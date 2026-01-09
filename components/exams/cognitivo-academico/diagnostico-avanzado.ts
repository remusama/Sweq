import { Question } from "../types"

export const diagnosticoAvanzado: Question[] = [
    {
        id: 1,
        text: "Secuencia Lógica: 2, 5, 11, 23, 47, ... ¿Cuál sigue y cuál es la regla?",
        options: [],
        correctAnswer: "95. (x2 + 1)",
        type: "open-ended",
        skill: "razonamiento-numerico"
    },
    {
        id: 2,
        text: "Analogía Visual: Si Cuadrado es a Cubo, Círculo es a...",
        options: [
            { id: "A", text: "Ovalo" },
            { id: "B", text: "Esfera" },
            { id: "C", text: "Cilindro" },
        ],
        correctAnswer: "B",
        type: "multiple-choice",
        skill: "razonamiento-espacial"
    },
    {
        id: 3,
        text: "Silogismo: Todos los A son B. Algunos B son C. Por lo tanto:",
        options: [
            { id: "A", text: "Todos los A son C" },
            { id: "B", text: "Algunos A son C" },
            { id: "C", text: "No se puede concluir nada con certeza sobre A y C" },
        ],
        correctAnswer: "C",
        type: "multiple-choice",
        skill: "logica-formal"
    },
    {
        id: 4,
        text: "Memoria de Trabajo: ¿Puedes repetir esta secuencia de números al revés? 7 - 2 - 9 - 4 - 1. (Escríbelos).",
        options: [],
        correctAnswer: "1 - 4 - 9 - 2 - 7",
        type: "open-ended", // In a real app audio/timed would be better, but text works for logic
        skill: "memoria-trabajo"
    },
    {
        id: 5,
        text: "Pensamiento Lateral: Un hombre entra a un bar y pide un vaso de agua. El barman saca una pistola y le apunta. El hombre dice 'gracias' y se va. ¿Por qué?",
        options: [],
        correctAnswer: "Tenía hipo. El susto se lo quitó.",
        type: "open-ended",
        skill: "pensamiento-lateral"
    },
    {
        id: 6,
        text: "Abstracción: ¿En qué se parecen una Bicicleta y un Avión?",
        options: [],
        correctAnswer: "Medios de transporte, tienen ruedas, hechos de metal, etc.",
        type: "open-ended",
        skill: "abstraccion-verbal"
    },
    {
        id: 7,
        text: "Patrones: AZ, CX, EV, GT, ...",
        options: [
            { id: "A", text: "IR" },
            { id: "B", text: "HS" },
            { id: "C", text: "JS" },
        ],
        correctAnswer: "A",
        type: "multiple-choice",
        skill: "patrones-alfanumericos"
    },
    {
        id: 8,
        text: "Si tuvieras que explicar el color rojo a una persona ciega de nacimiento, ¿cómo lo harías?",
        options: [],
        correctAnswer: "Usando sensaciones: calor, intensidad, fuego, pasión.",
        type: "open-ended",
        skill: "comunicacion-abstracta"
    },
    {
        id: 9,
        text: "Matriz de Raven (conceptual): Si tienes Arriba, Abajo, Izquierda... falta:",
        options: [
            { id: "A", text: "Adentro" },
            { id: "B", text: "Derecha" },
            { id: "C", text: "Centro" },
        ],
        correctAnswer: "B",
        type: "multiple-choice",
        skill: "logica-espacial"
    },
    {
        id: 10,
        text: "Comprensión: 'El mapa no es el territorio'. ¿Qué significa?",
        options: [],
        correctAnswer: "Nuestra representación de la realidad no es la realidad misma; es una simplificación subjetiva.",
        type: "open-ended",
        skill: "meta-cognicion"
    }
]
