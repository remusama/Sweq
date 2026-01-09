import { Question, ExamData } from "../exams/types"

// Importar exámenes por área
import * as ciencias from "../exams/ciencias"
import * as matematicas from "../exams/matematicas"
import * as humanidades from "../exams/humanidades"
import * as ingenieria from "../exams/ingenieria"
import * as medicina from "../exams/medicina"
import * as cognitivo from "../exams/cognitivo-academico"
import * as vocacional from "../exams/vocacional"
import * as razonamiento from "../exams/cognitivo-personal/razonamiento"
import * as aprendizaje from "../exams/cognitivo-personal/aprendizaje"
import * as criterio from "../exams/cognitivo-personal/criterio"
import * as adaptabilidad from "../exams/cognitivo-personal/adaptabilidad"
import * as autonomia from "../exams/cognitivo-personal/autonomia"

// Re-exportar tipos para compatibilidad
export type { Question, Option, ExamData } from "../exams/types"

// Construir el objeto central de datos
export const examData: Record<string, Record<string, Question[]>> = {
  ciencias: {
    "Física I: Mecánica Clásica": ciencias.fisicaClasica,
    "Química Orgánica": ciencias.quimicaOrganica,
    "Biología Celular": ciencias.biologiaCelular,
  },
  matematicas: {
    "Cálculo Diferencial": matematicas.calculoDiferencial,
    "Álgebra Lineal": matematicas.algebraLineal,
    "Estadística y Probabilidad": matematicas.estadistica,
  },
  humanidades: {
    "Historia Universal Contemporánea": humanidades.historiaUniversalContemporanea,
    "Filosofía Moderna": humanidades.filosofiaModerna,
    "Literatura Latinoamericana": humanidades.literaturaLatinoamericana,
  },
  ingenieria: {
    "Programación Orientada a Objetos": ingenieria.programacionOrientadaObjetos,
    "Análisis de Estructuras": ingenieria.analisisEstructuras,
    "Circuitos Eléctricos": ingenieria.circuitosElectricos,
  },
  medicina: {
    "Anatomía Humana": medicina.anatomiaHumana,
    "Fisiología Médica": medicina.fisiologiaMedica,
    "Farmacología Básica": medicina.farmacologiaBasica,
  },
  "cognitivo-academico": {
    "Diagnóstico Avanzado": cognitivo.diagnosticoAvanzado,
    "Diagnóstico Integral": cognitivo.diagnosticoAvanzado,
  },
  "vocacional": {
    "Orientación Vocacional": vocacional.orientacionVocacional,
  },
  "razonamiento": {
    "Lógica Proposicional": razonamiento.razonamiento,
    "Pensamiento Lateral": razonamiento.razonamiento,
  },
  "aprendizaje": {
    "Estrategias de Estudio": aprendizaje.aprendizaje,
    "Foco y Memoria": aprendizaje.aprendizaje,
  },
  "criterio": {
    "Análisis Crítico": criterio.criterio,
  },
  "adaptabilidad": {
    "Flexibilidad Cognitiva": adaptabilidad.adaptabilidad,
  },
  "autonomia": {
    "Autogestión del Tiempo": autonomia.autonomia,
  }
}

// Función auxiliar
export const getRandomQuestions = (
  area: string,
  subtopic: string,
  count: number = 12 // Reducido por defecto para el nuevo sistema, aunque la UI puede pedir más
): Question[] => {
  const questions = examData[area]?.[subtopic]
  if (!questions) return []
  // Si es vocacional, devolvemos todas en orden (no aleatorio)
  if (area === "vocacional") return questions

  const shuffled = [...questions].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}
