from .math_agent import MathAgent
from .science_agent import ScienceAgent
from .humanities_agent import HumanitiesAgent
from .engineering_agent import EngineeringAgent
from .medical_agent import MedicalAgent
from .cognitive_agent import CognitiveAgent
from .vocational_agent import VocationalAgent
from .unified_synthesizer import UnifiedSynthesizer
from .specialist_agent import SpecialistAgent

# Registry of Agents
AGENTS = {
    "matematicas": MathAgent(),
    "ciencias": ScienceAgent(),
    "humanidades": HumanitiesAgent(),
    "ingenieria": EngineeringAgent(),
    "medicina": MedicalAgent(),
    "cognitivo-academico": CognitiveAgent(),
    "vocacional": VocationalAgent(),
    "razonamiento": SpecialistAgent("Razonamiento", "ERES EL AGENTE DE DIAGNÓSTICO DE RAZONAMIENTO. Evalúa la lógica y el pensamiento lateral."),
    "aprendizaje": SpecialistAgent("Aprendizaje", "ERES EL AGENTE DE DIAGNÓSTICO DE APRENDIZAJE. Evalúa estrategias de estudio y foco."),
    "criterio": SpecialistAgent("Criterio", "ERES EL AGENTE DE DIAGNÓSTICO DE CRITERIO. Evalúa análisis crítico y ética."),
    "adaptabilidad": SpecialistAgent("Adaptabilidad", "ERES EL AGENTE DE DIAGNÓSTICO DE ADAPTABILIDAD. Evalúa flexibilidad cognitiva."),
    "autonomia": SpecialistAgent("Autonomía", "ERES EL AGENTE DE DIAGNÓSTICO DE AUTONOMÍA. Evalúa autogestión e iniciativa."),
    "autonomía": SpecialistAgent("Autonomía", "ERES EL AGENTE DE DIAGNÓSTICO DE AUTONOMÍA. Evalúa autogestión e iniciativa.")
}


SYNTHESIZER = UnifiedSynthesizer()

def analyze_exam(area: str, quiz_data: dict) -> dict:
    """
    Routes the analysis request to the specialized agent based on the area.
    """
    key = area.lower()
    agent = AGENTS.get(key)
    
    if not agent:
        # Fallback if area not found, try to map or default
        print(f"⚠️ Agente no encontrado para: {key}")
        return {
            "area": area,
            "error": "agente_no_encontrado",
            "nivel": 0,
            "razonamiento": "error_interno",
            "errores": ["area_desconocida"],
            "observaciones": "No se encontró un agente especializado para esta área."
        }
        
    return agent.analyze(quiz_data)

def generate_unified_prompt(latest_diagnosis: dict, skill_snapshot: dict = None, trends: dict = None, history: list = None) -> str:
    """
    Calls the synthesizer to aggregate reports using compressed state and episodic memory.
    """
    return SYNTHESIZER.synthesize(latest_diagnosis, skill_snapshot or {}, trends or {}, history or [])

