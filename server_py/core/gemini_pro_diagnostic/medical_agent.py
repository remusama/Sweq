from .base_agent import BaseAgent

class MedicalAgent(BaseAgent):
    def analyze(self, quiz_data: dict) -> dict:
        persona = """
        ERES EL AGENTE DE DIAGNÓSTICO MÉDICO/BIOLÓGICO.
        Tu función es evaluar la retención de sistemas complejos, la ética del cuidado y la precisión terminológica.
        Valora la integración de conocimientos fisiológicos.
        """
        return self._run_analysis("Medicina", persona, quiz_data)

    def _run_analysis(self, area: str, persona: str, quiz_data: dict):
        answers_text = ""
        for idx, item in enumerate(quiz_data.get("items", [])):
            q = item.get("question", "")
            a = item.get("answer", "")
            answers_text += f"[Q{idx+1}]: {q}\n[A]: {a}\n---\n"

        system = f"""
        {persona}
        TU TAREA: Analiza las respuestas y genera un JSON estricto.
        ESQUEMA DE SALIDA: {self.output_schema}
        """
        
        prompt = f"DATOS: {answers_text}\nTIEMPO: {quiz_data.get('totalTime', 0)}s"
        
        return self._generate(system, prompt)
