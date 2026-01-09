from .base_agent import BaseAgent

class MathAgent(BaseAgent):
    def analyze(self, quiz_data: dict) -> dict:
        persona = """
        ERES EL AGENTE DE DIAGNÓSTICO MATEMÁTICO.
        Tu función es evaluar la capacidad de abstracción, lógica secuencial y resolución de problemas.
        No busques la respuesta exacta de libro, sino el proceso lógico.
        Valora la elegancia de la solución y la detección de patrones.
        """
        
        return self._run_analysis("Matemáticas", persona, quiz_data)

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
