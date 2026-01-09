import { Question } from "../types"

export const orientacionVocacional: Question[] = [
    {
        id: 1,
        text: "Imagina que tienes recursos ilimitados para resolver un problema global. ¿Qué problema elegirías y qué enfoque (técnico, social, médico, artístico) usarías para solucionarlo?",
        options: [],
        correctAnswer: "",
        skill: "interes-global",
        type: "input-text",
    },
    {
        id: 2,
        text: "Si tuvieras que liderar un equipo, ¿qué rol prefieres asumir: el que define la visión, el que organiza los detalles logísticos, o el que media en los conflictos emocionales?",
        options: [
            { id: "A", text: "Visión y Estrategia" },
            { id: "B", text: "Logística y Ejecución" },
            { id: "C", text: "Mediación y Personas" },
        ],
        correctAnswer: "",
        skill: "liderazgo-preferencia",
        type: "multiple-choice", // Semi-open in analysis
    },
    {
        id: 3,
        text: "Describe una situación reciente en la que perdiste la noción del tiempo (estado de 'flow'). ¿Qué estabas haciendo?",
        options: [],
        correctAnswer: "",
        skill: "pasion-intrinseca",
        type: "input-text",
    },
    {
        id: 4,
        text: "Prefieres trabajar con: A) Datos precisos y lógica, B) Personas y emociones, C) Conceptos abstractos y teorías, D) Herramientas y objetos tangibles. ¿Por qué?",
        options: [
            { id: "A", text: "Datos y Lógica" },
            { id: "B", text: "Personas y Emociones" },
            { id: "C", text: "Teorías y Conceptos" },
            { id: "D", text: "Objetos y Herramientas" },
        ],
        correctAnswer: "",
        skill: "preferencia-trabajo",
        type: "multiple-choice", // With explanation field in UI ideally, but here standard
    },
    {
        id: 5,
        text: "¿Qué te frustra más: la ineficiencia, la injusticia, la falta de creatividad o la desorganización?",
        options: [
            { id: "A", text: "Ineficiencia" },
            { id: "B", text: "Injusticia" },
            { id: "C", text: "Falta de Creatividad" },
            { id: "D", text: "Desorganización" },
        ],
        correctAnswer: "",
        skill: "valores-nucleo",
        type: "multiple-choice",
    },
    {
        id: 6,
        text: "Si pudieras aprender instantáneamente una habilidad compleja, ¿cuál sería? (Ej: tocar piano, programar IA, cirugía, oratoria política...)",
        options: [],
        correctAnswer: "",
        skill: "aspiracion-tecnica",
        type: "input-text",
    },
    {
        id: 7,
        text: "Ante un problema complejo, ¿tu primer instinto es: investigar antecedentes, experimentar rápido, pedir opiniones o analizar la estructura lógica?",
        options: [
            { id: "A", text: "Investigar antecedentes" },
            { id: "B", text: "Experimentar rápido" },
            { id: "C", text: "Pedir opiniones" },
            { id: "D", text: "Analizar lógica" },
        ],
        correctAnswer: "",
        skill: "estilo-resolucion",
        type: "multiple-choice",
    },
    {
        id: 8,
        text: "¿Cómo te ves en 10 años: creando algo nuevo, dirigiendo una organización, ayudando a individuos uno a uno, o investigando descubrimientos?",
        options: [
            { id: "A", text: "Creando/Innovando" },
            { id: "B", text: "Dirigiendo/Gestionando" },
            { id: "C", text: "Ayudando/Sanando" },
            { id: "D", text: "Investigando/Descubriendo" },
        ],
        correctAnswer: "",
        skill: "vision-futuro",
        type: "multiple-choice",
    },
]
