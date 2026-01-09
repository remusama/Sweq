import json
import re
import datetime
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from ..core.settings import client
from ..core.state import eleonor_state, eleonor_boundary, eleonor_friction
from ..core.logic import update_eleonor_state, get_behavioral_mode, map_expression, get_ssml_voice_mode, count_tokens
from ..core.personality import get_system_prompt
from ..core.tts import generate_ssml_tts_base64
from ..core.database import SessionLocal, ExamResult, EleonorHistory, ChatMessage, EleonorSession
from ..core.skill_logic import get_skill_snapshot, get_trends
from ..core.gemini_pro_diagnostic import generate_unified_prompt

router = APIRouter()

class ChatRequest(BaseModel):
    text: str

async def generate_response_stream(user_text: str, session_id: str = "default"):
    db = SessionLocal()
    
    # 1. Fetch or initialize session state from DB
    session = db.query(EleonorSession).filter(EleonorSession.id == session_id).first()
    if not session:
        session = EleonorSession(id=session_id)
        db.add(session)
        db.commit()
    
    # Mapper for personality
    db_state = {
        "valence": session.valence,
        "tension": session.tension,
        "engagement": session.engagement
    }

    # 2. Add user message to DB
    new_user_msg = ChatMessage(role="user", content=user_text, session_id=session_id)
    db.add(new_user_msg)
    db.commit()

    # 3. Load last 10 messages for context
    past_messages = db.query(ChatMessage).filter(ChatMessage.session_id == session_id).order_by(ChatMessage.timestamp.desc()).limit(11).all()
    # reverse to get chronological order
    past_messages.reverse()
    formatted_history = [{"role": msg.role, "content": msg.content} for msg in past_messages]

    # 4. Fetch cognitive context from DB
    cognitive_context = ""
    try:
        latest_exam = db.query(ExamResult).order_by(ExamResult.timestamp.desc()).first()
        if latest_exam:
            snapshot = get_skill_snapshot(db)
            trends = get_trends(db)
            # Fetch last 5 episodic milestones
            history_milestones = db.query(EleonorHistory).order_by(EleonorHistory.timestamp.desc()).limit(5).all()
            history_list = [{"summary": h.summary, "signals": h.signals} for h in history_milestones]
            
            cognitive_context = generate_unified_prompt(latest_exam.data, snapshot, trends, history_list)
    except Exception as db_e:
        print(f"⚠️ Error al obtener contexto cognitivo de DB: {db_e}")

    system_prompt = get_system_prompt(db_state, cognitive_context)
    
    # Construct total messages for LLM (System + History)
    llm_messages = [{"role": "system", "content": system_prompt}] + formatted_history


    # 5. Sync global state with DB session (to ensure logic.py uses the right base)
    from ..core import state
    state.eleonor_state["valence"] = session.valence
    state.eleonor_state["tension"] = session.tension
    state.eleonor_state["engagement"] = session.engagement

    print(f"\n[CLIENTE] > {user_text}")
    try:
        stream = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=llm_messages,
            stream=True
        )

        full_content, is_resp, current_mode, interaction_decision = "", False, "Normal", "yes"

        async for chunk in stream:
            delta = chunk.choices[0].delta.content or ""
            full_content += delta
            
            # 1. Búsqueda de Decisión
            if not is_resp and "[DECISION]" in full_content and "respond:" in full_content:
                try:
                    target = full_content.split("respond:")[1].split("\n")[0].strip()
                    if target in ["yes", "minimal", "redirect", "pause"] and interaction_decision != target:
                        interaction_decision = target
                        print(f"DEBUG: Modelo decidió: {interaction_decision}")
                        yield f"data: {json.dumps({'type': 'decision', 'content': interaction_decision})}\n\n"
                except: pass

            # 2. Transición a Respuesta [TEXTO]
            if "[TEXTO]" in full_content and not is_resp:
                is_resp = True
                print("DEBUG: [TEXTO] tag detectado. Iniciando streaming de respuesta.")
                try:
                    # Extraer Análisis (Soporta [ANALISIS] y [ANALYSIS])
                    ana_tag = "[ANALISIS]" if "[ANALISIS]" in full_content else "[ANALYSIS]"
                    if ana_tag in full_content:
                        try:
                            # Intenta capturar el bloque JSON entre el tag y [TEXTO]
                            ana_blob = full_content.split(ana_tag)[1].split("[TEXTO]")[0].strip()
                            # Limpieza exhaustiva
                            ana_blob = re.sub(r'^[:\s]+', '', ana_blob)
                            # Extraer solo lo que está entre llaves si hay ruido extra
                            json_match = re.search(r'\{.*\}', ana_blob, re.DOTALL)
                            if json_match:
                                ana_blob = json_match.group(0)
                            elif "{" in ana_blob and "}" not in ana_blob: 
                                ana_blob += "}"
                            
                            # print(f"DEBUG: Bloque Análisis Extraído: '{ana_blob}'")
                            ana_json = json.loads(ana_blob)
                            
                            # Mapeo de nombres cortos v, t, e a nombres largos si es necesario
                            mapped_ana = {}
                            if "v" in ana_json: mapped_ana["valence_delta"] = ana_json["v"]
                            if "t" in ana_json: mapped_ana["tension_delta"] = ana_json["t"]
                            if "e" in ana_json: mapped_ana["engagement_delta"] = ana_json["e"]
                            
                            update_eleonor_state(mapped_ana or ana_json)
                        except Exception as inner_e:
                            print(f"⚠️ Error parsing JSON de análisis: {inner_e}")
                    
                    # Forzar envío de estado SIEMPRE que entremos en respuesta
                    current_mode = get_behavioral_mode(eleonor_state, {})
                    yield f"data: {json.dumps({'type': 'mode', 'content': current_mode})}\n\n"
                    # Nota: eleonor_boundary debe leerse del módulo state si fue actualizado por referencia, pero como es string...
                    # update_eleonor_state en logic.py actualiza state.eleonor_boundary. 
                    # Referenciamos state.eleonor_boundary aqui re-importando o asumiendo el módulo.
                    from ..core.state import eleonor_boundary as current_boundary 
                    yield f"data: {json.dumps({'type': 'state', 'content': {**eleonor_state, 'boundary': current_boundary}})}\n\n"
                    yield f"data: {json.dumps({'type': 'expression', 'content': map_expression(eleonor_state)})}\n\n"
                    
                    # Enviar el primer trozo de texto que llegó con el tag
                    rem_text = full_content.split("[TEXTO]")[-1]
                    if rem_text and interaction_decision != "pause":
                        yield f"data: {json.dumps({'type': 'text', 'content': rem_text})}\n\n"
                except Exception as e:
                    print(f"⚠️ Error procesando metadatos: {e}")
                continue

            # 3. Stream de texto continuo
            if is_resp and interaction_decision != "pause":
                yield f"data: {json.dumps({'type': 'text', 'content': delta})}\n\n"

        # Si el stream termina y nunca activamos is_resp (porque faltó el tag [TEXTO])
        if not is_resp and full_content.strip():
            print("⚠️ Tag [TEXTO] no encontrado. Enviando contenido bruto.")
            fallback_text = full_content.split("]")[-1].strip() if "]" in full_content else full_content
            yield f"data: {json.dumps({'type': 'text', 'content': fallback_text})}\n\n"
            is_resp = True

        # --- AUDIO FINAL ---
        res_text = ""
        if "[TEXTO]" in full_content:
            res_text = full_content.split("[TEXTO]")[-1].strip()
        elif is_resp:
             res_text = full_content.split("]")[-1].strip() if "]" in full_content else full_content

        if res_text and interaction_decision != "pause":
            print(f"DEBUG: Generando voz SSML para: {res_text[:30]}...")
            yield f"data: {json.dumps({'type': 'status', 'content': 'synthesizing_audio'})}\n\n"
            
            # Determinamos el modo SSML basado en el estado
            ssml_mode = get_ssml_voice_mode(eleonor_state)
            audio_b64 = await generate_ssml_tts_base64(res_text, ssml_mode, eleonor_state)
            
            if audio_b64:
                yield f"data: {json.dumps({'type': 'audio', 'content': audio_b64})}\n\n"
            
            # Guardar respuesta en el historial y registrar tokens
            new_assistant_msg = ChatMessage(role="assistant", content=res_text, session_id=session_id)
            db.add(new_assistant_msg)
            
            # Registro de consumo de tokens
            prompt_tokens = sum(count_tokens(m["content"]) for m in llm_messages)
            completion_tokens = count_tokens(full_content)
            print(f"📊 [TOKENS] Prompt: {prompt_tokens} | Completion: {completion_tokens} | Total: {prompt_tokens + completion_tokens}")

        # --- ACTUALIZACIÓN FINAL DE ESTADO (PERSISTENCIA DB) ---
        print(f"DEBUG: Persistiendo estado final en DB...")
        from ..core import state
        # Sincronizar objeto de sesión con el estado global mutado por logic.py
        session.valence = state.eleonor_state["valence"]
        session.tension = state.eleonor_state["tension"]
        session.engagement = state.eleonor_state["engagement"]
        session.last_updated = datetime.datetime.utcnow()
        db.commit()

        yield f"data: {json.dumps({'type': 'state', 'content': {**state.eleonor_state, 'boundary': state.eleonor_boundary}})}\n\n"
        
        current_mode = get_behavioral_mode(state.eleonor_state, {})
        yield f"data: {json.dumps({'type': 'mode', 'content': current_mode})}\n\n"
        
        yield f"data: {json.dumps({'type': 'done', 'content': ''})}\n\n"
    except Exception as e:
        import traceback
        traceback.print_exc() 
        yield f"data: {json.dumps({'type': 'error', 'content': f'Stream crashed: {str(e)}'})}\n\n"
    finally:
        db.close()


@router.post("/api/chat/stream")
async def chat_stream(request: ChatRequest):
    return StreamingResponse(generate_response_stream(request.text, session_id="user_default"), media_type="text/event-stream")
