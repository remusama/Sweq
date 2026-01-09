import os
import json
import google.generativeai as genai
from .settings import GEMINI_API_KEY
from .state import last_diagnosis

# Configurar GenAI
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
else:
    print("⚠️ GEMINI_API_KEY no configurada. El módulo de diagnóstico no funcionará.")

# Definición del esquema de salida esperado (como texto para el prompt, 
# ya que Flash soporta JSON mode pero la librería python lo maneja via generation_config)

DIAGNOSIS_SCHEMA = {
  "estado_cognitivo": "sobrecarga | normal | enfocado",
  "nivel_estres": "bajo | medio | alto",
  "autonomia": "baja | media | alta",
  "tolerancia_frustracion": "baja | media | alta",
  "riesgo_abandono": 0.0,
  "estrategia_recomendada": "guiado | autonomo | fragmentado"
}

SYSTEM_PROMPT = f"""
Eres una IA DIAGNÓSTICA fría y analítica. Tu único propósito es analizar datos crudos de comportamiento de un estudiante y generar un perfil cognitivo temporal en formato JSON.

NO debes:
- Conversar
- Motivar
- Explicar tu razonamiento
- Usar tono humano
- Inventar datos

Tu salida debe ser ESTRICTAMENTE un objeto JSON con esta estructura:
{json.dumps(DIAGNOSIS_SCHEMA, indent=2)}

Analiza los datos de entrada (tiempo por pregunta, cambios de respuesta, puntaje) e infiere el estado del usuario.
"""

async def analyze_user_behavior(raw_data: dict):
    """
    Envía datos crudos a Gemini 1.5 Flash y actualiza el estado global 'last_diagnosis'.
    """
    if not GEMINI_API_KEY:
        return None

    try:
        model = genai.GenerativeModel('gemini-1.5-flash', 
                                      system_instruction=SYSTEM_PROMPT)
        
        # Preparar el prompt con los datos
        user_msg = f"DATOS CRUDOS DEL USUARIO:\n{json.dumps(raw_data, indent=2)}"
        
        print("🧠 [DIAGNOSIS] Enviando datos a Gemini Flash...")
        
        # Configuración para forzar JSON
        generation_config = genai.Types.GenerationConfig(
            response_mime_type="application/json"
        )
        
        # Llamada asíncrona (la librería oficial tiene soporte async parcial o se usa run_in_executor, 
        # pero para simplicidad en FastAPI a veces se usa síncrono si es rápido, o generate_content_async)
        response = await model.generate_content_async(
            user_msg,
            generation_config=generation_config
        )
        
        # Parsear respuesta
        result_text = response.text
        diagnosis_json = json.loads(result_text)
        
        # Validar campos mínimos (simple)
        required_keys = ["estado_cognitivo", "estrategia_recomendada"]
        if not all(k in diagnosis_json for k in required_keys):
            print("⚠️ [DIAGNOSIS] Respuesta incompleta de Gemini Flash")
            return None
            
        print(f"✅ [DIAGNOSIS] Resultado: {json.dumps(diagnosis_json, ensure_ascii=False)}")
        
        # Actualizar estado global (importando el módulo state por referencia)
        from . import state
        state.last_diagnosis = diagnosis_json
        
        return diagnosis_json

    except Exception as e:
        print(f"❌ [DIAGNOSIS] Error: {str(e)}")
        return None
