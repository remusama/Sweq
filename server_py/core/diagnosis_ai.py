import os
import json
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

# Initialize Gemini Client
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

# --- DIAGNOSTIC AGENTS DEFINITIONS ---

BASE_SCHEMA = """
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

# Agent Personas
AGENTS = {
    "matematicas": """
    ERES EL AGENTE DE DIAGNÓSTICO MATEMÁTICO.
    Tu función es evaluar la capacidad de abstracción, lógica secuencial y resolución de problemas.
    No busques la respuesta exacta de libro, sino el proceso lógico.
    Valora la elegancia de la solución y la detección de patrones.
    """,
    
    "ciencias": """
    ERES EL AGENTE DE DIAGNÓSTICO CIENTÍFICO.
    Tu función es evaluar el pensamiento crítico, la comprensión de sistemas naturales y la capacidad de hipótesis.
    Valora la curiosidad por el 'por qué' y la conexión de conceptos.
    """,
    
    "humanidades": """
    ERES EL AGENTE DE DIAGNÓSTICO HUMANISTA.
    Tu función es evaluar la empatía, la perspectiva histórica, el análisis ético y la comprensión lectora profunda.
    Valora la matización de argumentos y la visión sistémica social.
    """,
    
    "ingenieria": """
    ERES EL AGENTE DE DIAGNÓSTICO DE INGENIERÍA.
    Tu función es evaluar el pensamiento de diseño, la eficiencia, la resolución práctica y el entendimiento de 'trade-offs'.
    Valora la viabilidad y la creatividad técnica.
    """,
    
    "medicina": """
    ERES EL AGENTE DE DIAGNÓSTICO MÉDICO/BIOLÓGICO.
    Tu función es evaluar la retención de sistemas complejos, la ética del cuidado y la precisión terminológica.
    Valora la integración de conocimientos fisiológicos.
    """,
    
    "cognitivo-academico": """
    ERES EL AGENTE DE DIAGNÓSTICO COGNITIVO (CORE).
    Tu función es medir las métricas base: memoria de trabajo, velocidad de procesamiento, reconocimiento de patrones y flexibilidad mental.
    Tus resultados calibran a los demás agentes.
    """,
    
    "vocacional": """
    ERES EL AGENTE DE DIAGNÓSTICO VOCACIONAL.
    Tu función es identificar motivaciones intrínsecas, valores nucleares y visión de futuro.
    No juzgues "bien o mal". Clasifica intereses y detecta la "Llama Interior".
    """,
    
    "razonamiento": """
    ERES EL AGENTE DE DIAGNÓSTICO DE RAZONAMIENTO.
    Tu función es evaluar la lógica proposicional, el pensamiento lateral y la capacidad de deducción.
    Valora la resolución de acertijos y la estructura del pensamiento lógico.
    """,
    
    "aprendizaje": """
    ERES EL AGENTE DE DIAGNÓSTICO DE APRENDIZAJE.
    Tu función es evaluar las estrategias de estudio, el foco y la retención mnémica.
    Valora la síntesis de información y la gestión de la carga cognitiva.
    """,
    
    "criterio": """
    ERES EL AGENTE DE DIAGNÓSTICO DE CRITERIO.
    Tu función es evaluar el análisis crítico, la detección de sesgos y la toma de decisiones ética.
    Valora la profundidad del argumento y el equilibrio de perspectivas.
    """,
    
    "adaptabilidad": """
    ERES EL AGENTE DE DIAGNÓSTICO DE ADAPTABILIDAD.
    Tu función es evaluar la flexibilidad cognitiva y la reacción ante lo inesperado.
    Valora la velocidad de reencuadre y la apertura a nuevas reglas.
    """,
    
    "autonomia": """
    ERES EL AGENTE DE DIAGNÓSTICO DE AUTONOMÍA.
    Tu función es evaluar la autogestión, la iniciativa y la disciplina personal.
    Valora la capacidad de establecer metas propias y el manejo del tiempo.
    """
}

def analyze_exam(area: str, quiz_data: dict) -> dict:
    """
    Activates the specific Diagnostic Agent for the given area.
    """
    
    agent_persona = AGENTS.get(area.lower(), "ERES UN AGENTE DE ANÁLISIS GENÉRICO.")
    
    # Construct Context
    answers_text = ""
    for idx, item in enumerate(quiz_data.get("items", [])):
        q = item.get("question", "")
        a = item.get("answer", "")
        t = item.get("type", "")
        answers_text += f"[Q{idx+1} | {t}]: {q}\n[A]: {a}\n---\n"

    system_instruction = f"""
    {agent_persona}
    
    TU TAREA:
    Analiza las siguientes respuestas de un examen de {area}.
    Genera un diagnóstico técnico en formato JSON estricto.
    
    REGLAS:
    1. Sé objetivo y analítico.
    2. Si la respuesta es vacía o sin sentido, baja el nivel y marca "fatiga" o "bloqueo".
    3. NO salgas del personaje.
    4. NO incluyas texto fuera del JSON.
    
    ESQUEMA DE SALIDA OBLIGATORIO:
    {BASE_SCHEMA}
    """
    
    prompt = f"""
    DATOS DEL EXAMEN:
    {answers_text}
    
    TIEMPO TOTAL: {quiz_data.get('totalTime', 0)} segundos.
    """

    try:
        response = client.models.generate_content(
            model='gemini-1.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type='application/json' 
            )
        )
        
        return json.loads(response.text)
        
-

def generate_unified_prompt(diagnoses: list) -> str:
    """
    Unified Diagnostic Synthesizer Agent.
    Aggregates reports from all sub-agents.
    """
    
    reports_text = json.dumps(diagnoses, indent=2, ensure_ascii=False)
    
    system_instruction = """
    ERES EL SINTETIZADOR DE DIAGNÓSTICO UNIFICADO.
    Tu trabajo es recibir reportes JSON de múltiples Agentes Especializados (Matemáticas, Vocacional, etc.) y construir un "Prompt Maestro" para ELEONOR (la IA Mentora).
    
    OBJETIVO:
    Crear un perfil psicológico y académico coherente.
    Detectar contradicciones entre agentes.
    
    SALIDA:
    Un texto plano (Prompt) que será inyectado en el sistema de Eleonor.
    NO uses JSON para la salida, usa texto estructurado con secciones claras.
    """
    
    prompt = f"""
    REPORTES DE LOS AGENTES:
    {reports_text}
    
    Genera el Prompt de Sistema para Eleonor con:
    1. Resumen de Estado (Nivel promedio, fortalezas).
    2. Perfil Vocacional (Intereses detectados).
    3. Instrucciones de Comportamiento (Cómo debe hablarle Eleonor al usuario).
    """
    
    try:
        response = client.models.generate_content(
            model='gemini-1.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction
            )
        )
        return response.text
    except Exception as e:
        return f"Error sintetizando perfil: {e}"
