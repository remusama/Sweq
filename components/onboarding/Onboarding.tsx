"use client"

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useEleonor } from '@/contexts/eleonor-context'
import { Input } from '@/components/ui/input'
import { createPortal } from 'react-dom'

const SCRIPT = [
    {
        id: 'presentacion',
        eleonor: "Hola me presento soy Eleonor. Antes de dejarte entrar, necesito entender un poco cómo piensas. No es un examen. Es solo para empezar bien.",
        isQuestion: false
    },
    {
        id: 'motivacion',
        eleonor: "Dime ¿Qué fue lo que te hizo llegar hasta aquí hoy?",
        isQuestion: true,
        index: 0
    },
    {
        id: 'objetivo',
        eleonor: "Si esto funcionara como debería… ¿Qué te gustaría mejorar o conseguir con tu aprendizaje?",
        isQuestion: true,
        index: 1
    },
    {
        id: 'experiencia',
        eleonor: "Sé honesto conmigo. ¿Cómo ha sido tu experiencia estudiando hasta ahora?",
        isQuestion: true,
        index: 2
    },
    {
        id: 'cierre',
        eleonor: "Con esto basta. Ya tengo una primera idea de ti. Vamos.",
        isQuestion: false
    }
]

const GUIDE_SCRIPT = [
    {
        id: 'guia_inicio',
        eleonor: "A tu izquierda tienes el menú principal. Desde ahí accedes a todo.",
        highlight: 'sidebar',
        expression: 'Explicando'
    },
    {
        id: 'guia_skillmap',
        eleonor: "En SkillMap puedes ver cómo avanzan tus habilidades y en qué áreas enfocarte.",
        highlight: 'skillmap',
        expression: 'Atenta'
    },
    {
        id: 'guia_examenes',
        eleonor: "Aquí practicarás con ejercicios y desafíos que se ajustan a tu nivel.",
        highlight: 'practice',
        expression: 'Pensativa'
    },
    {
        id: 'guia_logros',
        eleonor: "Este espacio muestra tus avances y los logros que vas desbloqueando.",
        highlight: 'achievements',
        expression: 'Atenta'
    },
    {
        id: 'guia_asistente',
        eleonor: "Y aquí estoy yo. Puedes volver cuando necesites ayuda o análisis.",
        highlight: 'assistant',
        expression: 'Saludando'
    },
    {
        id: 'guia_final',
        eleonor: "Eso es todo. Empieza cuando quieras, yo estaré cerca.",
        highlight: 'none',
        expression: 'Saludando'
    }
]

interface OnboardingProps {
    onComplete: () => void
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
    // FASE 3: Usar nueva API de presencia
    const { enterPresence, saveResponse, completeOnboarding, setGuideHighlight, preload } = useEleonor()
    const [step, setStep] = useState(0)
    const [guideStep, setGuideStep] = useState(-1)
    const [isGuiding, setIsGuiding] = useState(false)
    const [inputValue, setInputValue] = useState('')
    const [hasInteracted, setHasInteracted] = useState(false)
    const audioContextRef = React.useRef<AudioContext | null>(null)
    const animationFrameRef = React.useRef<number | null>(null)
    const bufferSourceRef = React.useRef<AudioBufferSourceNode | null>(null)
    const lastTextRef = React.useRef<string | null>(null)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const isLastStep = step === SCRIPT.length - 1
    const currentStep = isGuiding ? GUIDE_SCRIPT[guideStep] : SCRIPT[step]

    const playTTS = async (text: string, onFinish?: () => void) => {
        if (!text || text === lastTextRef.current) return
        lastTextRef.current = text

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/tts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            })
            const data = await response.json()
            if (data.audio) {
                // 1. Limpiar reproducción anterior
                if (animationFrameRef.current) {
                    cancelAnimationFrame(animationFrameRef.current)
                    animationFrameRef.current = null
                }
                if (bufferSourceRef.current) {
                    try {
                        bufferSourceRef.current.onended = null // Limpiar handler para evitar carreras
                        bufferSourceRef.current.stop();
                    } catch (e) { }
                }

                // 2. Inicializar AudioContext
                if (!audioContextRef.current || (audioContextRef.current.state as any) === 'closed') {
                    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
                    audioContextRef.current = new AudioContextClass()
                }
                const ctx = audioContextRef.current
                if (ctx.state === 'suspended') await ctx.resume()

                // Si llegamos aquí y sigue cerrado (fallo crítico), abortar
                if ((ctx.state as any) === 'closed') return;

                // 3. Decodificar audio
                const binaryString = atob(data.audio)
                const bytes = new Uint8Array(binaryString.length)
                for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i)
                }
                const audioBuffer = await ctx.decodeAudioData(bytes.buffer)

                // 4. Configurar Nodos (Verificando estado del contexto)
                if ((ctx.state as any) === 'closed') return;

                const analyser = ctx.createAnalyser()
                analyser.fftSize = 512
                const source = ctx.createBufferSource()
                source.buffer = audioBuffer
                source.connect(analyser)
                analyser.connect(ctx.destination)
                bufferSourceRef.current = source

                // 5. Loop de Análisis (Lip-Sync)
                const dataArray = new Uint8Array(analyser.frequencyBinCount)
                let currentAnimFrame: number;

                const updateAnalysis = () => {
                    analyser.getByteFrequencyData(dataArray)

                    const binCount = dataArray.length
                    const sampleRate = ctx.sampleRate

                    const bassEnd = Math.floor(200 / (sampleRate / 2) * binCount)
                    const midEnd = Math.floor(1000 / (sampleRate / 2) * binCount)
                    const highEnd = Math.floor(4000 / (sampleRate / 2) * binCount)

                    let bassSum = 0, midSum = 0, highSum = 0
                    for (let i = 0; i < bassEnd; i++) bassSum += dataArray[i]
                    for (let i = bassEnd; i < midEnd; i++) midSum += dataArray[i]
                    for (let i = midEnd; i < highEnd; i++) highSum += dataArray[i]

                    const bass = bassSum / (bassEnd || 1) / 255
                    const mid = midSum / (midEnd - bassEnd || 1) / 255
                    const high = highSum / (highEnd - midEnd || 1) / 255

                    const volume = Math.min(1.0, (bass * 0.6 + mid * 0.3 + high * 0.1) * 1.5)

                    window.dispatchEvent(new CustomEvent('avatar-speaking', {
                        detail: { volume, bass, mid, high }
                    }))

                    currentAnimFrame = requestAnimationFrame(updateAnalysis)
                    animationFrameRef.current = currentAnimFrame
                }

                source.onended = () => {
                    // Solo cancelar si es el frame que nosotros iniciamos
                    if (animationFrameRef.current === currentAnimFrame) {
                        cancelAnimationFrame(currentAnimFrame)
                        animationFrameRef.current = null
                    }
                    window.dispatchEvent(new CustomEvent('avatar-speaking', { detail: { volume: 0 } }))

                    // Disparar callback de finalización después de un breve delay
                    if (onFinish) {
                        setTimeout(onFinish, 300)
                    }
                }

                source.start(0)
                updateAnalysis()
            }
        } catch (e) {
            console.error("TTS Error:", e)
            if (onFinish) onFinish() // Fallback
        }
    }

    // Cleanup en desmonte
    useEffect(() => {
        return () => {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
            if (bufferSourceRef.current) {
                try { bufferSourceRef.current.stop(); } catch (e) { }
            }
            if (audioContextRef.current) {
                audioContextRef.current.close()
            }
        }
    }, [])

    // FASE 4: Onboarding controla presencia al montar
    useEffect(() => {
        preload() // CRITICAL: Activar preload para que isAuthorized sea true
        enterPresence('INTRO_ACTIVE')
        // NO cleanup aquí - la presencia se controla explícitamente en el flujo
    }, [enterPresence, preload])

    useEffect(() => {
        if (!currentStep) return

        const handleNextStep = () => {
            if (isGuiding) {
                if (guideStep < GUIDE_SCRIPT.length - 1) {
                    setGuideStep(prev => prev + 1)
                } else {
                    // SECUENCIA DE SALIDA: Liberar y Ocultar
                    enterPresence('INTRO_DONE')
                    enterPresence('IDLE_HIDDEN')
                    onComplete()
                }
            } else {
                const scriptStep = currentStep as any
                if (!scriptStep.isQuestion) {
                    if (step < SCRIPT.length - 1) {
                        setStep(prev => prev + 1)
                    } else {
                        completeOnboarding()
                        setIsGuiding(true)
                        setGuideStep(0)
                        enterPresence('GUIDE_ACTIVE')
                    }
                }
            }
        }

        const scriptStep = currentStep as any
        if (scriptStep.isQuestion && !hasInteracted) return; // Esperar interacción para preguntas

        playTTS(currentStep.eleonor, handleNextStep)

        if (isGuiding) {
            const guideStepData = currentStep as any
            setGuideHighlight(guideStepData.highlight || null)

            if (guideStepData.expression) {
                window.dispatchEvent(new CustomEvent('avatar-expression', {
                    detail: { expression: guideStepData.expression }
                }))
            }
        }
    }, [step, guideStep, isGuiding, setGuideHighlight, playTTS])

    const handleSend = () => {
        const scriptStep = currentStep as any
        if (inputValue.trim() !== '' && scriptStep.isQuestion) {
            saveResponse(scriptStep.index!, inputValue.trim())
            setInputValue('')
            if (step < SCRIPT.length - 1) {
                setStep(step + 1)
            } else {
                completeOnboarding()
                setIsGuiding(true)
                setGuideStep(0)
                enterPresence('GUIDE_ACTIVE')
            }
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSend()
        }
    }

    const unlockAudio = () => {
        setHasInteracted(true)
        // Intentar desbloquear AudioContext inmediatamente
        if (!audioContextRef.current) {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
            audioContextRef.current = new AudioContextClass()
        }
        if (audioContextRef.current.state === 'suspended') {
            audioContextRef.current.resume()
        }
    }

    if (!mounted) return null

    return createPortal(
        <>
            {/* CAPA 1: Atmósfera de Eleonor */}
            <AnimatePresence>
                {!isGuiding && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[210] overflow-hidden pointer-events-none"
                    >
                        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-cyan-500/10 rounded-full blur-[140px] animate-pulse" style={{ animationDuration: '8s' }} />
                        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-emerald-500/10 rounded-full blur-[140px] animate-pulse" style={{ animationDuration: '12s' }} />
                        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-cyan-400/5 rounded-full blur-[100px] animate-bounce" style={{ animationDuration: '20s' }} />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* CAPA 2: Desenfoque de Fondo */}
            <AnimatePresence>
                {!isGuiding && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[220] backdrop-blur-[80px]"
                    />
                )}
            </AnimatePresence>

            {/* CAPA 3: Contenido */}
            <div className={`fixed inset-0 z-[300] flex flex-col overflow-hidden pointer-events-none ${isGuiding ? 'justify-end items-end p-8 md:p-12' : 'items-center justify-center'}`}>
                <div className={`w-full ${isGuiding ? 'max-w-md' : 'max-w-4xl'} flex flex-col items-center gap-12`}>
                    {!isGuiding && <div className="h-[30vh] w-full" />}

                    <div className={`w-full flex flex-col items-center gap-12 relative ${!isGuiding ? 'animate-in fade-in duration-1000' : ''}`}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStep.id}
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                                transition={{ duration: 0.6, ease: "circOut" }}
                                className={`pointer-events-auto ${isGuiding ? 'bg-black/70 backdrop-blur-3xl p-6 rounded-[1.5rem] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-l-cyan-500/50 border-l-4 w-full' : 'text-center max-w-2xl'}`}
                            >
                                <h2 className={`${isGuiding ? 'text-sm md:text-base font-medium' : 'text-3xl md:text-5xl font-bold tracking-tight'} text-white leading-relaxed`}
                                    style={!isGuiding ? {
                                        textShadow: '0 2px 4px rgba(0,0,0,0.8), 0 4px 10px rgba(0,0,0,0.6)'
                                    } : {}}>
                                    {currentStep.eleonor}
                                </h2>
                            </motion.div>
                        </AnimatePresence>

                        {!isGuiding && !hasInteracted && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="pointer-events-auto"
                            >
                                <button
                                    onClick={unlockAudio}
                                    className="px-12 py-5 bg-cyan-500 hover:bg-cyan-400 text-white rounded-full font-black text-lg uppercase tracking-widest shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all hover:scale-105"
                                >
                                    Conectar con Eleonor
                                </button>
                            </motion.div>
                        )}

                        {!isGuiding && hasInteracted && (currentStep as any).isQuestion && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2, duration: 0.5 }}
                                className="w-full max-w-lg relative group pointer-events-auto flex flex-col items-center gap-6"
                            >
                                <div className="relative w-full">
                                    <Input
                                        autoFocus
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Escribe aquí..."
                                        className="bg-black/60 backdrop-blur-xl border-white/10 rounded-2xl text-center text-xl h-20 focus-visible:ring-2 focus-visible:ring-cyan-500/50 transition-all placeholder:text-white/30 text-white font-medium pr-16"
                                    />
                                    <button
                                        onClick={handleSend}
                                        disabled={!inputValue.trim()}
                                        className="absolute right-3 top-3 bottom-3 aspect-square bg-cyan-500 hover:bg-cyan-400 disabled:opacity-30 disabled:hover:bg-cyan-500 text-white rounded-xl flex items-center justify-center transition-all"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                                    </button>
                                </div>
                                <div className="text-center animate-pulse hidden md:block">
                                    <span className="text-[11px] uppercase tracking-[0.3em] font-bold text-cyan-400">Presiona Enter para enviar</span>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>

                {/* Botón de Saltar Intro (Developer Tool) */}
                <div className="absolute top-8 right-8 pointer-events-auto">
                    <button
                        onClick={() => {
                            if (bufferSourceRef.current) {
                                try { bufferSourceRef.current.stop(); } catch (e) { }
                            }
                            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
                            window.dispatchEvent(new CustomEvent('avatar-speaking', { detail: { volume: 0 } }));
                            completeOnboarding();
                            onComplete();
                        }}
                        className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/40 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 hover:text-white transition-all backdrop-blur-md"
                    >
                        SALTAR INTRO
                    </button>
                </div>
            </div>
        </>,
        document.body
    )
}
