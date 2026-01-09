"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Clock, CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, Brain, Send } from "lucide-react"

import { Question } from "../exams/types"
import { BackgroundAnimation } from "../shared/BackgroundAnimation"
import { submitExam } from "@/lib/api/skills"

interface QuizInterfaceProps {

  questions: Question[]
  title: string
  area: string
  onComplete: (score: number, answers: Record<number, string>) => void
  onExit: () => void
  duration?: number // en segundos
}

export function QuizInterface({
  questions,
  title,
  area,
  onComplete,
  onExit,
  duration: _duration // Ignoramos el prop para forzar el estándar
}: QuizInterfaceProps) {
  const duration = 600; // 10 minutos exactos sin excepciones


  // Navigation State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [direction, setDirection] = useState(1) // 1 for forward, -1 for backward

  // Data State
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [inputText, setInputText] = useState("")

  // Status State
  const [timeRemaining, setTimeRemaining] = useState(duration)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState<any>(null)

  // Timer
  useEffect(() => {
    if (isFinished) return
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          handleFinishQuiz()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [isFinished])

  // Current Question
  const question = questions[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex === questions.length - 1

  // Navigation Handlers
  const handleNext = () => {
    // Save current input if text type
    if (question.type === "input-text" || question.type === "open-ended") {
      setAnswers(prev => ({ ...prev, [question.id]: inputText }))
    }

    if (currentQuestionIndex < questions.length - 1) {
      setDirection(1)
      setCurrentQuestionIndex(prev => prev + 1)
      setInputText(answers[questions[currentQuestionIndex + 1]?.id] || "")
    }
  }

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setDirection(-1)
      setCurrentQuestionIndex(prev => prev - 1)
      setInputText(answers[questions[currentQuestionIndex - 1]?.id] || "")
    }
  }

  const handleSelectOption = (optionId: string) => {
    setAnswers(prev => ({ ...prev, [question.id]: optionId }))
  }

  // Finish Handler
  const handleFinishQuiz = async () => {
    // Save last input
    const finalAnswers = { ...answers }
    if (question.type === "input-text" || question.type === "open-ended") {
      finalAnswers[question.id] = inputText
    }

    setIsSubmitting(true)
    setIsFinished(true)

    // Construct Payload for AI
    const items = questions.map(q => ({
      questionId: q.id,
      question: q.text,
      answer: finalAnswers[q.id] || "Sin respuesta",
      type: q.type || "multiple-choice"
    }))

    const payload = {
      examTitle: title,
      area: area,
      items: items,
      totalTime: duration - timeRemaining
    }

    try {
      console.log("🧠 Enviando a IA...", payload)
      const data = await submitExam(payload)

      if (data) {
        setAiAnalysis(data.analysis)
        console.log("✅ Diagnóstico recibido y persistido:", data)
        // Trigger generic refresh event for other components
        window.dispatchEvent(new Event('skills-updated'));
      } else {

        throw new Error("No data received from AI")
      }

    } catch (error) {
      console.error("Error submitting exam:", error)
      setAiAnalysis({
        nivel: 0,
        razonamiento: "Error de conexión",
        observaciones: "No se pudo conectar con el sistema de diagnóstico."
      })
    } finally {
      setIsSubmitting(false)
    }
  }


  // Render Result Screen
  if (isFinished && !isSubmitting) {
    return (
      <div className="relative min-h-screen w-full flex items-center justify-center p-6 overflow-hidden">
        <BackgroundAnimation />
        <div className="fixed inset-0 bg-[#0B0121]/80 backdrop-blur-[2px] z-[-1]" />

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-2xl relative z-10"
        >
          <Card className="p-8 md:p-12 border border-white/10 bg-[#120824]/60 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_0_50px_-10px_rgba(191,0,255,0.2)]">
            <div className="text-center mb-10">
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-[#bf00ff]/20 to-transparent border border-[#bf00ff]/30 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(191,0,255,0.3)]">
                <Brain className="w-10 h-10 text-[#bf00ff]" />
              </div>
              <h2 className="text-3xl font-black italic tracking-tight text-white uppercase drop-shadow-lg mb-3">
                Procesamiento Completado
              </h2>
              <p className="text-purple-200/50 text-xs font-bold tracking-[0.2em] uppercase">Módulo de Diagnóstico SkillTech</p>
            </div>

            {aiAnalysis ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 rounded-2xl bg-black/40 border border-white/5 backdrop-blur-md">
                    <p className="text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-2">Índice de Dominio</p>
                    <div className="flex items-end gap-2 mt-1">
                      <span className="text-4xl font-black text-white">{aiAnalysis.nivel}</span>
                      <span className="text-sm font-bold text-[#bf00ff] mb-1">%</span>
                    </div>
                  </div>
                  <div className="p-6 rounded-2xl bg-black/40 border border-white/5 backdrop-blur-md">
                    <p className="text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-2">Perfil Detectado</p>
                    <p className="text-xl font-bold text-white mt-1 capitalize tracking-tight">{aiAnalysis.razonamiento}</p>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#bf00ff]/5 border border-[#bf00ff]/20 backdrop-blur-md relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#bf00ff]" />
                  <h3 className="text-xs font-black text-[#bf00ff] mb-3 flex items-center gap-2 tracking-widest uppercase">
                    <Brain className="w-4 h-4" /> Insight del Núcleo
                  </h3>
                  <p className="text-gray-300 text-sm leading-relaxed font-medium italic">
                    "{aiAnalysis.observaciones || "Patrones de decisión consistentes con el perfil técnico evaluado. Datos integrados."}"
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center text-red-400 font-bold uppercase tracking-widest py-10">Error en Sincronización de Datos</div>
            )}

            <Button
              onClick={onExit}
              className="w-full mt-10 bg-gradient-to-r from-[#7a00cc] to-[#bf00ff] hover:from-[#9d00ff] hover:to-[#df80ff] text-white font-black tracking-[0.2em] border-0 py-7 rounded-2xl shadow-xl transition-all hover:scale-[1.02] uppercase text-xs"
            >
              Cerrar Evaluación
            </Button>
          </Card>
        </motion.div>
      </div>
    )
  }

  // Render Question Screen
  return (
    <div className="relative min-h-screen w-full flex flex-col pt-24 overflow-hidden">
      <BackgroundAnimation />
      <div className="fixed inset-0 bg-[#0B0121]/90 z-[-1]" />

      <div className="max-w-5xl mx-auto w-full p-6 md:p-10 flex-1 flex flex-col relative z-10">
        {/* Header */}
        <div className="flex justify-between items-end mb-12 border-b border-white/5 pb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-1.5 h-6 bg-[#bf00ff] rounded-full" />
              <h2 className="text-2xl font-black italic tracking-tight text-white uppercase">
                {title}
              </h2>
            </div>
            <p className="text-[10px] font-bold text-purple-200/40 tracking-[0.2em] ml-5 uppercase">
              {area} • SkillTech Diagnostics v1.0
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Tiempo Restante</span>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10 backdrop-blur-md">
                <Clock className="w-3.5 h-3.5 text-[#bf00ff]" />
                <span className="font-mono text-sm font-bold text-white">
                  {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="mb-12">
          <div className="flex justify-between items-end text-[10px] font-black tracking-widest text-gray-500 mb-3 uppercase">
            <span>Situación {currentQuestionIndex + 1} de {questions.length}</span>
            <span className="text-[#bf00ff]">{Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}%</span>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
            <motion.div
              className="h-full bg-gradient-to-r from-[#7a00cc] to-[#bf00ff]"
              initial={{ width: 0 }}
              animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Question Card Area */}
        <div className="flex-1 flex flex-col justify-start">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={currentQuestionIndex}
              custom={direction}
              initial={{ x: direction * 40, opacity: 0, scale: 0.98 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: direction * -40, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="w-full"
            >
              <Card className="p-8 md:p-12 bg-[#120824]/40 backdrop-blur-xl border border-white/10 rounded-[2.5rem] min-h-[450px] flex flex-col shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)]">

                <div className="mb-10">
                  <span className="text-[10px] font-black text-[#bf00ff] tracking-[0.3em] uppercase block mb-4">Contexto de la situación</span>
                  <h3 className="text-xl md:text-2xl font-bold mb-8 leading-tight text-white tracking-tight">
                    {question.text}
                  </h3>
                </div>

                <div className="flex-1">
                  {/* Opciones Múltiples */}
                  {(question.type === "multiple-choice" || !question.type) && (
                    <div className="grid grid-cols-1 gap-4">
                      {question.options.map((option: any) => (
                        <button
                          key={option.id}
                          onClick={() => handleSelectOption(option.id)}
                          className={`p-6 rounded-2xl border transition-all duration-300 flex items-center justify-between group relative overflow-hidden
                            ${answers[question.id] === option.id
                              ? "border-[#bf00ff] bg-[#bf00ff]/10 shadow-[0_0_30px_-5px_rgba(191,0,255,0.3)]"
                              : "border-white/5 bg-white/5 hover:border-white/20 hover:bg-white/[0.08]"
                            }`}
                        >
                          <div className="flex items-center gap-4 relative z-10">
                            <div className={`w-2 h-2 rounded-full transition-all duration-300 ${answers[question.id] === option.id ? "bg-[#bf00ff] scale-125 shadow-[0_0_10px_#bf00ff]" : "bg-gray-700"}`} />
                            <span className={`text-base font-medium transition-colors ${answers[question.id] === option.id ? "text-white" : "text-gray-400 group-hover:text-gray-200"}`}>
                              {option.text}
                            </span>
                          </div>
                          {answers[question.id] === option.id && (
                            <motion.div layoutId="checkIcon" className="relative z-10">
                              <CheckCircle2 className="w-5 h-5 text-[#bf00ff]" />
                            </motion.div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Input de Texto / Open Ended */}
                  {(question.type === "input-text" || question.type === "open-ended") && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="relative"
                    >
                      <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Desarrolla tu respuesta detallando tu lógica de decisión..."
                        className="w-full h-56 bg-black/40 border border-white/10 rounded-2xl p-6 text-base font-medium text-white focus:border-[#bf00ff]/50 focus:ring-1 focus:ring-[#bf00ff]/30 outline-none resize-none transition-all placeholder:text-gray-600 custom-scrollbar"
                      />
                      <div className="absolute bottom-4 right-4 text-[10px] font-bold text-gray-600 tracking-widest uppercase">
                        Text Area Mode - {inputText.length} chars
                      </div>
                    </motion.div>
                  )}
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Nav */}
        <div className="flex justify-between items-center mt-12 mb-8">
          <Button
            variant="ghost"
            onClick={handlePrev}
            disabled={currentQuestionIndex === 0}
            className="text-gray-500 hover:text-white hover:bg-white/5 px-6 font-bold tracking-widest uppercase text-[10px]"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-2" /> Atrás
          </Button>

          {isLastQuestion ? (
            <Button
              onClick={handleFinishQuiz}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-[#7a00cc] to-[#bf00ff] hover:from-[#9d00ff] hover:to-[#df80ff] text-white px-10 py-6 rounded-xl font-black tracking-[0.2em] shadow-xl hover:scale-[1.02] transition-all uppercase text-[10px]"
            >
              {isSubmitting ? "Sincronizando..." : "Enviar a Núcleo IA"}
              {!isSubmitting && <Brain className="w-4 h-4 ml-2" />}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-8 py-6 rounded-xl font-black tracking-widest uppercase text-[10px] transition-all"
            >
              Siguiente <ArrowRight className="w-3.5 h-3.5 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
