import os
import json
import base64
import asyncio
import time
import random
from google import genai
from google.genai import types
from .settings import GEMINI_API_KEY

# Configuración de modelos
PRIMARY_MODEL = "gemini-2.0-flash-exp" 
FALLBACK_MODEL = "gemini-1.5-flash" 

client = None
if GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)

# Instrucción del sistema para el modo "Sensor de Escucha"
LISTENING_SYSTEM_PROMPT = """
ERES EL SENSOR DE ESCUCHA DE ELEONOR (ANTIGRAVITY SENSOR).
Tu única función es procesar el audio del usuario y devolver un JSON estructurado.

NO eres un asistente. NO respondas al usuario. NO generes consejos.
Solo traduce el audio a datos técnicos para que el cerebro de Eleonor (GPT-4o-Mini) decida qué hacer.

DEBES DETECTAR:
1. transcript: El texto exacto que dijo el usuario.
2. intent: La intención (pregunta, reflexión, queja, duda, saludo, silencio).
3. emotion: El estado emocional detectado en la voz (neutral, ansioso, motivado, frustrado, cansado, curioso).
4. clarity: Un valor de 0.0 a 1.0 sobre la claridad del audio.

REGLAS DE ORO:
- Si hay mucho ruido o no se entiende, pon clarity < 0.5 y un transcript indicando [AUDIO_CONFUSO].
- Si el usuario interrumpe o habla con urgencia, identifícalo en el intent como 'interruption'.
- Tu salida DEBE ser ÚNICAMENTE un JSON válido.

ESQUEMA DE SALIDA:
{
  "transcript": "...",
  "intent": "...",
  "emotion": "...",
  "clarity": 0.0
}
"""

async def listen_to_audio(audio_bytes: bytes, mime_type: str = "audio/webm", retries: int = 2):
    """
    Recibe bytes de audio y los envía a Gemini para su análisis sensorial.
    Implementa fallback de modelo y reintentos para errores de cuota (429).
    """
    if not client:
        return {"error": "Gemini API no configurada"}

    models_to_try = [PRIMARY_MODEL, FALLBACK_MODEL]
    
    for model_id in models_to_try:
        for attempt in range(retries):
            try:
                # Gemini Python SDK soporta pasar bytes directamente en partes de contenido
                response = client.models.generate_content(
                    model=model_id,
                    contents=[
                        types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
                        "Analiza este audio sensorialmente siguiendo tus instrucciones de sistema."
                    ],
                    config=types.GenerateContentConfig(
                        system_instruction=LISTENING_SYSTEM_PROMPT,
                        response_mime_type='application/json'
                    )
                )

                return json.loads(response.text)

            except Exception as e:
                error_str = str(e)
                if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                    if model_id == PRIMARY_MODEL:
                        print(f"⚠️ Quota excedida en {model_id}. Intentando fallback...")
                        break # Salta al siguiente modelo
                    
                    wait_time = (2 ** attempt) + random.uniform(0, 1)
                    print(f"⚠️ Rate Limit en {model_id}. Reintentando en {wait_time:.2f}s...")
                    await asyncio.sleep(wait_time)
                else:
                    print(f"❌ Error crítico en Gemini Listener ({model_id}): {e}")
                    if model_id == PRIMARY_MODEL: break # Intentar con el siguiente modelo
                    return get_safe_default(str(e))

    return get_safe_default("Todos los modelos fallaron o agotaron cuota")

def get_safe_default(error_msg: str):
    """Devuelve un estado seguro para no bloquear el flujo."""
    return {
        "transcript": "[AUDIO_SIN_PROCESAR]",
        "intent": "none",
        "emotion": "neutral",
        "clarity": 0.1,
        "error_detail": error_msg
    }
