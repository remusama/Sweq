from fastapi import APIRouter, UploadFile, File, HTTPException
from ..core.gemini_sensor import listen_to_audio
from ..core.gemini_pro_diagnostic import SYNTHESIZER

router = APIRouter()

@router.post("/api/gemini/listen")
async def gemini_listen(file: UploadFile = File(...)):
    """
    Endpoint que recibe audio, lo pasa por el Sensor Gemini (Capa 1)
    y envía los resultados al sintetizador.
    """
    try:
        audio_bytes = await file.read()
        mime_type = file.content_type or "audio/webm"
        
        print(f"🎙️ [GEMINI-LISTEN] Procesando audio: {len(audio_bytes)} bytes")
        
        # 1. Procesar con Gemini (Capa 1)
        result = await listen_to_audio(audio_bytes, mime_type)
        
        # 2. Enviar al Sintetizador
        if hasattr(SYNTHESIZER, "receive_gemini"):
            SYNTHESIZER.receive_gemini(result)
            
        print(f"✅ [GEMINI-LISTEN] Resultado: {result.get('intent')} | {result.get('emotion')}")
        
        return result
        
    except Exception as e:
        print(f"❌ Error en /api/gemini/listen: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
