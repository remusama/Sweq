import os
import json
import time
import random
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

class BaseAgent:
    def __init__(self):
        self.client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))
        # Using the experimental model as it's the only one confirming to exist (despite rate limits)
        self.model_name = 'gemini-flash-latest'
        
        self.output_schema = """
        {
          "area": "Nombre del Área",
          "nivel": integer (0-100),
          "razonamiento": "string (descripción del tipo de pensamiento dominante)",
          "errores": ["string (error identificado 1)", "string (error identificado 2)"],
          "confianza": "Baja" | "Media" | "Alta",
          "fatiga": "Baja" | "Media" | "Alta",
          "potencial": "Bajo" | "Medio" | "Alto",
          "observaciones": "string (insight clave para el sistema central)"
        }
        """

    def _generate(self, system_instruction: str, prompt: str, json_output: bool = True, retries: int = 3):
        """Helper to call Gemini API with retry logic."""
        
        config = types.GenerateContentConfig(
            system_instruction=system_instruction
        )
        
        if json_output:
            config.response_mime_type = 'application/json'

        for attempt in range(retries):
            try:
                response = self.client.models.generate_content(
                    model=self.model_name,
                    contents=prompt,
                    config=config
                )
                
                if json_output:
                    return json.loads(response.text)
                return response.text
                
            except Exception as e:
                # Check for rate limit or quota errors (often 429)
                error_str = str(e)
                if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                    wait_time = (2 ** attempt) + random.uniform(0, 1)
                    print(f"⚠️ Rate Limit (429) en Agente. Reintentando en {wait_time:.2f}s... (Intento {attempt+1}/{retries})")
                    time.sleep(wait_time)
                else:
                    # Non-retriable error
                    import traceback
                    traceback.print_exc()
                    print(f"❌ Error crítico en Agente: {e}")
                    if json_output:
                        return {
                            "area": "error",
                            "nivel": 0,
                            "razonamiento": "error_interno",
                            "errores": [str(e)],
                            "observaciones": "Fallo del sistema AI."
                        }
                    return f"Error: {e}"
        
        # If retries exhausted
        msg = "Excedido lìmite de reintentos (Rate Limit)."
        print(f"❌ {msg}")
        if json_output:
             return {
                "area": "error",
                "nivel": 0,
                "razonamiento": "timeout",
                "errores": [msg],
                "observaciones": "Servidor saturado."
            }
        return msg
