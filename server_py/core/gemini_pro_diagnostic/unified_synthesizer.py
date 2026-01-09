import json
from .base_agent import BaseAgent

class UnifiedSynthesizer(BaseAgent):
    def synthesize(self, latest_diagnosis: dict, skill_snapshot: dict, trends: dict, history: list = []) -> str:
        """
        Generates a master prompt for Eleonor using compressed state and episodic memory.
        Avoids raw data to optimize tokens and improve UX.
        """
        
        system_instruction = """
        ERES EL SINTETIZADOR DE DIAGNÓSTICO UNIFICADO. 
        Tu trabajo es construir un "Prompt Maestro" para ELEONOR (la IA Mentora).
        
        REGLAS DE ORO:
        1. NO reveles puntajes técnicos (ej: 80%).
        2. NO menciones "según tu último examen".
        3. Habla como si ya supieras el estado del usuario (Omninisciencia Natural).
        4. Usa el SNAPSHOT, las TENDENCIAS y la MEMORIA EPISÓDICA para calibrar el tono.
        
        ESTRUCTURA DE SALIDA:
        - [CONTEXTO COGNITIVO]: Resumen de fortalezas y áreas en desarrollo actuales.
        - [ESTRATEGIA DE ACOMPAÑAMIENTO]: Cómo debe actuar Eleonor (mentora, coach, apoyo) basándose en las tendencias.
        - [MEMORIA DE SESIÓN]: UN INSIGHT EVOLUTIVO. Conecta el diagnóstico actual con los HITOS de la memoria episódica. 
          Ejemplo: Si antes le costaba el razonamiento y ahora lo domina, destaca ese crecimiento sin citar el examen.
        """
        
        # Formatear historia para el prompt
        history_text = "\n".join([f"- {h.get('summary', '')}" for h in history]) if history else "Sin hitos previos registrados."
        
        prompt = f"""
        ESTADO ACTUAL (Skillmap Snapshot):
        {json.dumps(skill_snapshot, indent=2)}
        
        TENDENCIAS:
        {json.dumps(trends, indent=2)}
        
        MEMORIA EPISÓDICA (HITOS):
        {history_text}
        
        ÚLTIMO DIAGNÓSTICO (Resumen):
        {latest_diagnosis.get('observaciones', 'Sin observaciones')}
        """
        
        # We want text output, not JSON
        return self._generate(system_instruction, prompt, json_output=False)


    def receive_gemini(self, data: dict):
        """
        Recibe las señales de Gemini (Capa 1) y actualiza el estado global.
        """
        from ..state import gemini_signals
        gemini_signals["transcript"] = data.get("transcript", "")
        gemini_signals["intent"] = data.get("intent", "none")
        gemini_signals["emotion"] = data.get("emotion", "neutral")
        gemini_signals["clarity"] = data.get("clarity", 1.0)
        
        print(f"📡 [SYNTH] Señales Gemini actualizadas: {gemini_signals['intent']} | {gemini_signals['emotion']}")
