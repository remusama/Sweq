"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Microscope, Calculator, BookMarked, Code, Stethoscope, BrainCircuit,
  FileText, BookOpen, Award, Clock, Calendar, ChevronRight, Play, Info,
  Zap, Lightbulb, Scale, RefreshCw, User, Brain
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { QuizInterface } from "../quiz/QuizInterface"
import { getRandomQuestions } from "../quiz/QuizData"
import { cn } from "@/lib/utils"
import { BackgroundAnimation } from "../shared/BackgroundAnimation"

// --- DATOS Y LÓGICA DE EXÁMENES (INTACTA) ---
// --- DATOS Y LÓGICA DE ÁREAS ---
const academicAreas = [
  {
    id: "ciencias",
    name: "Ciencias",
    icon: Microscope,
    color: "from-emerald-400 to-cyan-500",
    textColor: "text-emerald-400",
    exams: [
      { id: "fisica-1", title: "Física I: Mecánica Clásica", professor: "Dr. Ricardo Alonso", duration: "120 min", questions: 45, date: "2023-12-15", status: "Disponible", difficulty: 75 },
      { id: "quimica-organica", title: "Química Orgánica", professor: "Dra. María Fernández", duration: "90 min", questions: 30, date: "2023-12-18", status: "Disponible", difficulty: 80 },
      { id: "biologia-celular", title: "Biología Celular", professor: "Dr. Javier Martínez", duration: "100 min", questions: 40, date: "2023-12-10", status: "Disponible", difficulty: 65 },
    ],
  },
  {
    id: "matematicas",
    name: "Matemáticas",
    icon: Calculator,
    color: "from-blue-400 to-indigo-500",
    textColor: "text-blue-400",
    exams: [
      { id: "calculo-1", title: "Cálculo Diferencial", professor: "Dr. Pablo Sánchez", duration: "120 min", questions: 25, date: "2023-12-14", status: "Disponible", difficulty: 85 },
      { id: "algebra-lineal", title: "Álgebra Lineal", professor: "Dra. Laura Gómez", duration: "90 min", questions: 30, date: "2023-12-20", status: "Disponible", difficulty: 80 },
      { id: "estadistica", title: "Estadística y Probabilidad", professor: "Dr. Carlos Ruiz", duration: "100 min", questions: 35, date: "2023-12-08", status: "Disponible", difficulty: 70 },
    ],
  },
  {
    id: "humanidades",
    name: "Humanidades",
    icon: BookMarked,
    color: "from-amber-400 to-orange-500",
    textColor: "text-amber-400",
    exams: [
      { id: "historia-universal", title: "Historia Universal Contemporánea", professor: "Dra. Ana Rodríguez", duration: "90 min", questions: 40, date: "2023-12-13", status: "Disponible", difficulty: 60 },
      { id: "filosofia", title: "Filosofía Moderna", professor: "Dr. Eduardo Torres", duration: "80 min", questions: 25, date: "2023-12-19", status: "Disponible", difficulty: 65 },
      { id: "literatura", title: "Literatura Latinoamericana", professor: "Dra. Carmen Vega", duration: "100 min", questions: 30, date: "2023-12-07", status: "Disponible", difficulty: 55 },
    ],
  },
  {
    id: "ingenieria",
    name: "Ingeniería",
    icon: Code,
    color: "from-cyan-400 to-blue-600",
    textColor: "text-cyan-400",
    exams: [
      { id: "programacion", title: "Programación Orientada a Objetos", professor: "Dr. Miguel Ángel López", duration: "120 min", questions: 30, date: "2023-12-16", status: "Disponible", difficulty: 75 },
      { id: "estructuras", title: "Análisis de Estructuras", professor: "Dra. Sofía Mendoza", duration: "100 min", questions: 25, date: "2023-12-21", status: "Disponible", difficulty: 85 },
      { id: "circuitos", title: "Circuitos Eléctricos", professor: "Dr. Roberto Díaz", duration: "90 min", questions: 35, date: "2023-12-09", status: "Disponible", difficulty: 80 },
    ],
  },
  {
    id: "medicina",
    name: "Medicina",
    icon: Stethoscope,
    color: "from-rose-400 to-red-600",
    textColor: "text-rose-400",
    exams: [
      { id: "anatomia", title: "Anatomía Humana", professor: "Dr. Fernando Gutiérrez", duration: "120 min", questions: 50, date: "2023-12-17", status: "Disponible", difficulty: 90 },
      { id: "fisiologia", title: "Fisiología Médica", professor: "Dra. Patricia Herrera", duration: "110 min", questions: 45, date: "2023-12-22", status: "Disponible", difficulty: 85 },
      { id: "farmacologia", title: "Farmacología Básica", professor: "Dr. Alejandro Morales", duration: "100 min", questions: 40, date: "2023-12-11", status: "Disponible", difficulty: 80 },
    ],
  },
]

const personalAreas = [
  {
    id: "razonamiento",
    name: "Razonamiento",
    icon: Zap,
    color: "from-yellow-400 to-orange-500",
    textColor: "text-yellow-400",
    exams: [
      { id: "raz-1", title: "Lógica Proposicional", professor: "IA SkillTech", duration: "30 min", questions: 15, date: "Siempre", status: "Disponible", difficulty: 60 },
      { id: "raz-2", title: "Pensamiento Lateral", professor: "IA SkillTech", duration: "25 min", questions: 10, date: "Siempre", status: "Disponible", difficulty: 70 },
    ],
  },
  {
    id: "aprendizaje",
    name: "Aprendizaje",
    icon: Lightbulb,
    color: "from-green-400 to-emerald-600",
    textColor: "text-green-400",
    exams: [
      { id: "apr-1", title: "Estrategias de Estudio", professor: "IA SkillTech", duration: "40 min", questions: 20, date: "Siempre", status: "Disponible", difficulty: 50 },
      { id: "apr-2", title: "Foco y Memoria", professor: "IA SkillTech", duration: "35 min", questions: 15, date: "Siempre", status: "Disponible", difficulty: 65 },
    ],
  },
  {
    id: "criterio",
    name: "Criterio",
    icon: Scale,
    color: "from-blue-400 to-indigo-600",
    textColor: "text-blue-400",
    exams: [
      { id: "cri-1", title: "Análisis Crítico", professor: "IA SkillTech", duration: "45 min", questions: 18, date: "Siempre", status: "Disponible", difficulty: 75 },
    ],
  },
  {
    id: "adaptabilidad",
    name: "Adaptabilidad",
    icon: RefreshCw,
    color: "from-purple-400 to-pink-600",
    textColor: "text-purple-400",
    exams: [
      { id: "ada-1", title: "Flexibilidad Cognitiva", professor: "IA SkillTech", duration: "30 min", questions: 12, date: "Siempre", status: "Disponible", difficulty: 65 },
    ],
  },
  {
    id: "autonomia",
    name: "Autonomía",
    icon: User,
    color: "from-rose-400 to-red-600",
    textColor: "text-rose-400",
    exams: [
      { id: "aut-1", title: "Autogestión del Tiempo", professor: "IA SkillTech", duration: "40 min", questions: 20, date: "Siempre", status: "Disponible", difficulty: 70 },
    ],
  },
  {
    id: "cognitivo-academico",
    name: "Cognitivo-Académico",
    icon: BrainCircuit,
    color: "from-cyan-400 to-blue-500",
    textColor: "text-cyan-400",
    exams: [
      { id: "diag-1", title: "Diagnóstico Integral", professor: "IA SkillTech", duration: "50 min", questions: 25, date: "Siempre", status: "Disponible", difficulty: 80 },
    ],
  },
]

const allAreas = [...academicAreas, ...personalAreas]

export function Practice() {
  const [activeCategory, setActiveCategory] = useState<'academica' | 'personal'>('academica')
  const [selectedTab, setSelectedTab] = useState("examenes")
  const [selectedArea, setSelectedArea] = useState("ciencias")
  const [showNotification, setShowNotification] = useState(false)
  const [activeExam, setActiveExam] = useState<any>(null)
  const [examResults, setExamResults] = useState<any>(null)

  const currentAreas = activeCategory === 'academica' ? academicAreas : personalAreas

  // Si cambiamos de categoría y el área seleccionada no existe en la nueva, seleccionamos la primera
  useEffect(() => {
    if (!currentAreas.find(a => a.id === selectedArea)) {
      setSelectedArea(currentAreas[0].id)
    }
  }, [activeCategory, currentAreas, selectedArea])

  const currentArea = allAreas.find(a => a.id === selectedArea) || currentAreas[0]

  // --- LÓGICA DE EXAMEN ---
  const handleStartExam = (exam: any) => {
    const areaMap: Record<string, string> = {
      ciencias: "ciencias",
      matematicas: "matematicas",
      humanidades: "humanidades",
      ingenieria: "ingenieria",
      medicina: "medicina",
      "cognitivo-academico": "cognitivo-academico",
      razonamiento: "razonamiento",
      aprendizaje: "aprendizaje",
      criterio: "criterio",
      adaptabilidad: "adaptabilidad",
      autonomia: "autonomia",
    }
    const currentArea = allAreas.find((area) => area.id === selectedArea)
    if (!currentArea) return
    const selectedExam = currentArea.exams.find((e: any) => e.id === exam.id)
    if (!selectedExam) return

    if (selectedExam.status === "Disponible") {
      const questions = getRandomQuestions(areaMap[selectedArea], selectedExam.title, 20)
      if (questions.length > 0) {
        setActiveExam({ ...selectedExam, area: currentArea.name, questions })
      } else {
        notify("No hay preguntas disponibles para este examen.")
      }
    } else {
      notify("Este examen no está disponible actualmente.")
    }
  }

  const handleCompleteExam = (score: number, answers: any) => {
    setExamResults({
      score,
      answers,
      examTitle: activeExam.title,
      area: activeExam.area,
      date: new Date().toISOString(),
    })
  }

  const handleCancelExam = () => {
    setActiveExam(null)
    setExamResults(null)
  }

  const notify = (msg: string) => {
    setShowNotification(true)
    setTimeout(() => setShowNotification(false), 3000)
  }

  if (activeExam) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed inset-0 z-50 bg-[#0B0121]"
      >
        <QuizInterface
          title={activeExam.title}
          area={activeExam.area}
          questions={activeExam.questions}
          duration={Number.parseInt(activeExam.duration)}
          onComplete={handleCompleteExam}
          onExit={handleCancelExam}
        />
      </motion.div>
    )
  }


  return (
    <div className="bg-[#050110] relative min-h-screen text-white overflow-hidden font-sans flex flex-col pt-20"> {/* Add padding top for safe area */}

      {/* BACKGROUND GLOBAL */}
      <BackgroundAnimation />
      <div className="fixed inset-0 bg-[#0B0121] opacity-60 z-[-5]" />

      {/* HEADER TITLE - SKILLMAP STYLE - ABSOLUTE TO FIX POSITIONING ISSUE */}
      <div className="absolute top-6 left-20 z-50">
        <h1 className="text-4xl font-black italic tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
          PRACTICE
        </h1>
      </div>

      {/* HORIZONTAL AREA SELECTOR BAR */}
      <div className="w-full flex flex-col md:flex-row justify-center items-center py-4 relative z-40 bg-[#050110]/20 backdrop-blur-sm border-b border-white/5 mt-4 px-6 gap-6">

        {/* CATEGORY TOGGLE */}
        <div className="flex p-1 bg-white/5 rounded-xl border border-white/10 backdrop-blur-md">
          <button
            onClick={() => setActiveCategory('academica')}
            className={cn(
              "px-4 py-2 rounded-lg text-[10px] font-bold tracking-widest transition-all",
              activeCategory === 'academica' ? "bg-white text-black" : "text-white/40 hover:text-white"
            )}
          >
            ACADÉMICAS
          </button>
          <button
            onClick={() => setActiveCategory('personal')}
            className={cn(
              "px-4 py-2 rounded-lg text-[10px] font-bold tracking-widest transition-all",
              activeCategory === 'personal' ? "bg-white text-black" : "text-white/40 hover:text-white"
            )}
          >
            PERSONALES
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto px-4 max-w-full custom-scrollbar pb-2 flex-1 scroll-smooth">
          {currentAreas.map(area => {
            const isActive = selectedArea === area.id
            return (
              <button
                key={area.id}
                onClick={() => setSelectedArea(area.id)}
                className={cn(
                  "group flex flex-col items-center gap-2 min-w-[100px] p-2 rounded-xl transition-all duration-300 relative",
                  isActive ? "bg-white/5 shadow-[0_0_20px_-5px_rgba(255,255,255,0.1)] scale-105" : "hover:bg-white/5 opacity-60 hover:opacity-100"
                )}
              >
                <div className={cn(
                  "p-3 rounded-full transition-all duration-300",
                  isActive ? "bg-gradient-to-br from-white/10 to-transparent border border-white/20" : "bg-transparent"
                )}>
                  <area.icon className={cn("w-6 h-6 transition-all duration-300",
                    isActive ? area.textColor : "text-gray-400 group-hover:text-white"
                  )} />
                </div>
                <span className={cn(
                  "text-[10px] font-bold tracking-widest uppercase transition-colors",
                  isActive ? "text-white" : "text-gray-500"
                )}>
                  {area.name}
                </span>

                {isActive && (
                  <motion.div
                    layoutId="activeTabBottom"
                    className={cn("absolute bottom-0 w-1/2 h-0.5 rounded-full bg-gradient-to-r", area.color)}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10 w-full max-w-7xl mx-auto px-6">

        {/* Module Header & Filters */}
        <div className="py-8 flex flex-col md:flex-row justify-between items-end border-b border-[#ffffff10] mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className={cn("w-2 h-8 rounded-full bg-gradient-to-b", currentArea.color)} />
              <h2 className="text-5xl font-black italic tracking-tighter text-white drop-shadow-xl uppercase">
                {currentArea.name}
              </h2>
            </div>
            <p className="text-purple-200/60 text-sm font-medium tracking-wide">
              MODULO DE ENTRENAMIENTO Y DIAGNÓSTICO
            </p>
          </div>

          <div className="flex p-1 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md mt-4 md:mt-0">
            {[
              { id: 'examenes', icon: FileText, label: 'EVALUACIONES' },
              { id: 'ejercicios', icon: BookOpen, label: 'PRÁCTICAS' },
              { id: 'desafios', icon: Award, label: 'ESCENARIOS' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={cn(
                  "px-5 py-2 rounded-lg text-xs font-bold tracking-wider flex items-center gap-2 transition-all",
                  selectedTab === tab.id
                    ? "bg-[#bf00ff] text-white shadow-[0_0_15px_-5px_#bf00ff]"
                    : "text-gray-500 hover:text-white"
                )}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Cards Grid */}
        <div className="flex-1 overflow-y-auto pb-20 custom-scrollbar pr-2">
          <AnimatePresence mode="wait">
            {selectedTab === 'examenes' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {currentArea.exams.map((exam, i) => (
                  <motion.div
                    key={exam.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="group relative h-full"
                  >
                    <div className="h-full bg-[#120824]/60 backdrop-blur-xl border border-[#ffffff10] rounded-[2rem] p-6 relative overflow-hidden transition-all duration-300 hover:border-[#bf00ff]/50 hover:bg-[#1a0b36]/80 hover:shadow-[0_0_40px_-10px_rgba(191,0,255,0.2)] hover:-translate-y-1">

                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#bf00ff] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                      <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase font-bold tracking-widest text-[#bf00ff] mb-1">Módulo 0{i + 1}</span>
                          <Badge variant="outline" className={cn("bg-black/40 border-0 font-bold text-[10px] px-2 py-0.5 backdrop-blur-md rounded-md",
                            exam.status === 'Disponible' ? 'text-emerald-400 bg-emerald-400/10' : 'text-gray-500'
                          )}>
                            {exam.status === 'Disponible' ? '● ONLINE' : '○ OFFLINE'}
                          </Badge>
                        </div>
                        <div className="p-2.5 bg-white/5 rounded-xl group-hover:bg-[#bf00ff]/20 transition-colors">
                          <FileText className="w-5 h-5 text-purple-200" />
                        </div>
                      </div>

                      <h3 className="text-lg font-bold mb-1 text-white leading-tight group-hover:text-[#e0aaff] transition-colors line-clamp-2">
                        {exam.title}
                      </h3>
                      <p className="text-xs text-gray-400 mb-6 font-medium flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-gray-500" />
                        {exam.professor}
                      </p>

                      <div className="space-y-4 mt-auto">
                        <div className="bg-black/30 rounded-xl p-3 grid grid-cols-2 gap-y-2 gap-x-3 text-[10px]">
                          <div>
                            <span className="text-gray-600 block mb-0.5 uppercase tracking-wider">Duración</span>
                            <span className="text-white font-mono flex items-center gap-1"><Clock className="w-3 h-3 text-[#bf00ff]" /> {exam.duration}</span>
                          </div>
                          <div>
                            <span className="text-gray-600 block mb-0.5 uppercase tracking-wider">Items</span>
                            <span className="text-white font-mono flex items-center gap-1"><BrainCircuit className="w-3 h-3 text-[#bf00ff]" /> {exam.questions}</span>
                          </div>
                          <div className="col-span-2 pt-1 border-t border-white/5 mt-1">
                            <div className="flex justify-between mb-1">
                              <span className="text-gray-600 uppercase tracking-wider">Complejidad</span>
                              <span className="text-white font-mono">{exam.difficulty}%</span>
                            </div>
                            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-blue-500 to-[#bf00ff]"
                                style={{ width: `${exam.difficulty}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <Button
                          onClick={() => handleStartExam(exam)}
                          className="w-full bg-gradient-to-r from-[#7a00cc] to-[#bf00ff] hover:from-[#9d00ff] hover:to-[#df80ff] text-white font-bold tracking-wide border-0 py-5 rounded-xl shadow-lg shadow-purple-900/20 transition-all group-hover:shadow-purple-900/40 group-hover:scale-[1.02]"
                        >
                          <Play className="w-3.5 h-3.5 mr-2 fill-current" />
                          INICIAR
                        </Button>
                      </div>

                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {selectedTab !== 'examenes' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-[50vh]"
              >
                <div className="w-24 h-24 rounded-full bg-[#bf00ff]/10 flex items-center justify-center mb-4 relative">
                  <div className="absolute inset-0 border border-[#bf00ff]/30 rounded-full animate-ping opacity-20" />
                  <Info className="w-10 h-10 text-[#bf00ff]" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2 tracking-wide uppercase">Sección {selectedTab}</h3>
                <p className="text-gray-400 text-center max-w-sm text-sm">
                  Este módulo de entrenamiento cognitivo estará disponible en la próxima actualización de SkillTech.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notification Toast */}
        <AnimatePresence>
          {showNotification && (
            <motion.div
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className="absolute bottom-8 right-8 z-50 bg-[#1a052b]/95 border border-[#bf00ff]/50 p-4 rounded-xl shadow-[0_0_30px_-10px_#bf00ff] flex items-center gap-4 backdrop-blur-md max-w-sm"
            >
              <div className="w-10 h-10 rounded-full bg-[#bf00ff]/20 flex items-center justify-center flex-shrink-0">
                <Info className="w-5 h-5 text-[#bf00ff]" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wide">Acceso Restringido</h4>
                <p className="text-xs text-gray-300 mt-1">Función disponible próximamente.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  )
}
