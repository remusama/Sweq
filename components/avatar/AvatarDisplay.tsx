"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
    getStageConfig,
    FIXED_AVATAR_MODEL_SCALE
} from '@/lib/scaling-utils';
import { useEleonor } from '@/contexts/eleonor-context';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

// --- 🎬 MODOS DE CÁMARA CINEMATOGRÁFICOS ---
type CameraMode = 'INTRO' | 'GUIDE' | 'ASSISTANT' | 'HIDDEN';

const CAMERA_PRESETS: Record<CameraMode, { scale: number, xOffset: number, yOffset: number, opacity: number }> = {
    INTRO: {
        scale: 0.4,
        xOffset: 0,
        yOffset: 180, // "De muslos para arriba"
        opacity: 1,
    },
    GUIDE: {
        scale: 0.35,
        xOffset: 80,
        yOffset: 100,  // "Cuerpo completo"
        opacity: 1,
    },
    ASSISTANT: {
        scale: 0.45,   // AJUSTADO POR USUARIO - NO TOCAR
        xOffset: 0, // AJUSTADO POR USUARIO - NO TOCAR
        yOffset: 250,  // AJUSTADO POR USUARIO - NO TOCAR
        opacity: 1,
    },
    HIDDEN: {
        scale: 0.5,
        xOffset: 0,
        yOffset: 2000,
        opacity: 0,
    },
};

const MANUAL_EXPRESSION_DATA: Record<string, any> = {
    'Feliz': { ParamEyeRSmile: 1.0, Param35: 1.0, Param36: 1.0, ParamMouthForm: 1.0, ParamCheek: 0.43, Param88: -1.0 },
    'Enojo': { Param86: 1.0, ParamBodyAngleX: 10.0, ParamBodyAngleZ: 10.0, Param87: 1.0 },
    'coqueta': { ParamAngleX: -12.33, ParamAngleY: -13.16, ParamAngleZ: -20.69, Param35: -1.0, Param36: -1.0, ParamCheek: 1.0, ParamBodyAngleZ: -0.94, Param87: 0.0, Param88: -1.0 },
    'Tristeza': { ParamEyeBallY: -0.35, ParamMouthForm: -1.0, ParamCheek: 0.75, Param88: 0.0 },
    'Tristeza2': { ParamAngleY: -8.68, ParamEyeLSmile: 1.0, ParamEyeRSmile: 1.0, ParamMouthForm: -1.0 },
    'Mentira': { ParamAngleZ: 30.0, ParamEyeBallX: 0.86, ParamMouthForm: 1.0, ParamBodyAngleY: 10.0, ParamBodyAngleZ: 9.64 },
    'Prueba': { ParamEyeLOpen: -1.0, ParamMouthOpenY: 0.45 },
    'Explicando': { ParamPawMove1: 1.0, ParamPawMove2: 1.0, ParamBodyAngleX: -20.0, ParamAngleX: -20.0, ParamBodyAngleZ: -15.0, ParamAngleZ: -15.0 },
    'Atenta': { ParamPawMove1: 0.8, ParamPawMove2: 0.8, ParamAngleX: 15.0, ParamBodyAngleY: 12.0, ParamEyeSmile: 1.0, ParamAngleZ: 8.0, ParamBrowRY: 0.5, ParamBrowLY: 0.5 },
    'Saludando': { ParamPawMove1: 1.0, ParamPawMove2: 1.0, ParamBodyAngleY: 15.0, ParamAngleY: 15.0, ParamEyeSmile: 1.0, ParamBodyAngleX: 5.0 },
    'Pensativa': { ParamAngleX: -15.0, ParamAngleZ: 25.0, ParamBodyAngleZ: 20.0, ParamPawMove1: 0.8, ParamBrowLY: 0.8, ParamBrowRY: -0.2 }
};

let scriptsLoadingPromise: Promise<void> | null = null;
type TransitionState = 'STABLE' | 'EXITING' | 'ENTERING';

const AvatarDisplay = () => {
    const { presence, isAuthorized, isGuideActive, currentPage, cognitiveState, isVisible, isHistoryOpen } = useEleonor();
    // NOTA: Ignoramos el estado 'position' legacy para mover el modelo. 
    // La cámara centralizada es la única fuente de verdad para model.x/y/scale.
    const containerRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const [status, setStatus] = useState<string>('Esperando...');
    const [error, setError] = useState<string | null>(null);
    const [isModelLoaded, setIsModelLoaded] = useState(false);
    const [expressions, setExpressions] = useState<string[]>([]);
    const [activeExp, setActiveExp] = useState<string | null>(null);

    const appRef = useRef<any>(null);
    const modelRef = useRef<any>(null);

    // Refs para gestión de audio y expresiones
    const currentExpParams = useRef<Record<string, number>>({});
    const targetExpParams = useRef<Record<string, number>>({});
    const transitionState = useRef<TransitionState>('STABLE');
    const pendingExp = useRef<string | null>(null);
    const currentVolume = useRef(0);
    const vSmooth = useRef(0);
    const prevVol = useRef(0);
    const freqBands = useRef({ bass: 0, mid: 0, high: 0 });
    const mousePos = useRef({ x: 0, y: 0 });

    // Refs para parpadeo natural
    const blinkState = useRef<'OPEN' | 'CLOSING' | 'CLOSED' | 'OPENING'>('OPEN');
    const blinkProgress = useRef(1.0);
    const nextBlinkTime = useRef(Date.now() + 2000);
    const lastBlinkUpdate = useRef(Date.now());

    // Refs para Mirada Humana (Saccades)
    const saccadePos = useRef({ x: 0, y: 0 });
    const lastSaccadeTime = useRef(0);
    const lastMoveTime = useRef(Date.now());

    // Refs para lerp de cámara cinematográfica
    const cameraState = useRef({
        scale: CAMERA_PRESETS.HIDDEN.scale,
        x: 0,
        y: 2000
    });

    // --- 📐 CÁLCULO DE MODO ---
    const getCameraMode = useCallback((): CameraMode => {
        // 1. REGLA SUPREMA: Durante INTRO_ACTIVE, la cámara es INTRO. 
        if (presence === 'INTRO_ACTIVE') return 'INTRO';

        // 2. MODOS ACTIVOS (Prioridad sobre transiciones técnicas)
        const isGuide = presence === 'GUIDE_ACTIVE' || isGuideActive;
        const isIntervention = presence === 'INTERVENTION';
        const isAssistantPage = currentPage === 'assistant';

        if (isGuide) return 'GUIDE';
        if (isIntervention || isAssistantPage) return 'ASSISTANT';

        // 3. TRANSICIONES Y ESTADOS TÉCNICOS
        const isIntroDone = presence === 'INTRO_DONE';
        // if (isIntroDone) return 'INTRO'; // Mantener intro en el frame de salida

        const isNeeded = isGuide || isAssistantPage || isIntervention || isIntroDone;
        if (!isNeeded) return 'HIDDEN';

        return 'HIDDEN';
    }, [presence, currentPage, isGuideActive])

    // --- 📸 LOOP DE CÁMARA LERP ---
    const updateCameraLerp = useCallback((app: any, model: any) => {
        const vh = window.innerHeight;
        const vw = window.innerWidth;
        const viewportScale = vh / 1080;
        const mode = getCameraMode();
        let preset = { ...CAMERA_PRESETS[mode] };

        // AJUSTE DINÁMICO HISTORIAL: Si el historial está abierto, Eleonor se retrae
        if (isHistoryOpen) {
            if (vw < 768) {
                // En móvil la mandamos muy abajo o la ocultamos
                preset.yOffset = 800;
                preset.opacity = 0.2;
                preset.scale = 0.3;
            } else {
                // En desktop la movemos a la izquierda para dejar ver el Sheet (que sale de la derecha)
                preset.xOffset = -150;
                preset.scale = 0.35;
            }
        }

        // Objetivos finales
        const targetScale = FIXED_AVATAR_MODEL_SCALE * viewportScale * preset.scale;
        const targetX = app.screen.width / 2 + (preset.xOffset * viewportScale);
        const targetY = (app.screen.height / 2) + (preset.yOffset * viewportScale);

        // LERP cinemático (Factor de suavizado 0.1 por frame)
        const lerpFactor = 0.08;
        cameraState.current.scale += (targetScale - cameraState.current.scale) * lerpFactor;
        cameraState.current.x += (targetX - cameraState.current.x) * lerpFactor;
        cameraState.current.y += (targetY - cameraState.current.y) * lerpFactor;

        model.scale.set(cameraState.current.scale);
        model.x = cameraState.current.x;
        model.y = cameraState.current.y;
    }, [getCameraMode, isHistoryOpen]);

    // --- 🚀 INICIALIZACIÓN PERSISTENTE (ÚNICA) ---
    useEffect(() => {
        let mounted = true;

        const loadScripts = () => {
            if (scriptsLoadingPromise) return scriptsLoadingPromise;
            scriptsLoadingPromise = (async () => {
                const scripts = [
                    '/live2d-libs/pixi.min.js',
                    '/live2d-libs/live2d.min.js',
                    '/live2d-libs/live2dcubismcore.min.js',
                    '/live2d-libs/pixi-live2d-display.min.js'
                ];
                for (const src of scripts) {
                    await new Promise<void>((resolve, reject) => {
                        if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
                        const script = document.createElement('script');
                        script.src = src;
                        script.async = false;
                        script.onload = () => resolve();
                        script.onerror = () => reject(new Error(`Failed to load ${src}`));
                        document.body.appendChild(script);
                    });
                }
            })();
            return scriptsLoadingPromise;
        };

        const init = async () => {
            if (appRef.current) return;

            // Loop de espera hasta estar autorizado (sin re-montar el efecto)
            if (!isAuthorized) {
                if (mounted) setTimeout(init, 500);
                return;
            }

            try {
                if (!containerRef.current) {
                    if (mounted) setTimeout(init, 100);
                    return;
                }

                setStatus('Inicializando...');
                await loadScripts();
                if (!mounted) return;

                const PIXI = (window as any).PIXI;
                const app = new PIXI.Application({
                    width: window.innerWidth,
                    height: window.innerHeight,
                    backgroundAlpha: 0,
                    autoStart: true,
                    resolution: window.devicePixelRatio || 1,
                    antialias: true,
                });

                if (viewportRef.current) {
                    viewportRef.current.appendChild(app.view as HTMLCanvasElement);
                }
                appRef.current = app;

                const model = await PIXI.live2d.Live2DModel.from('/models/Tubasa/TUBASA_014.model3.json', {
                    autoInteract: false,
                });

                if (!mounted) {
                    app.destroy(true, { children: true, texture: true, baseTexture: true });
                    return;
                }

                model.autoplay = false;
                model.anchor.set(0.5, 0.5);
                modelRef.current = model;
                app.stage.addChild(model);

                // Configuración de expresiones
                const manager = model.internalModel?.expressionManager as any;
                if (manager) {
                    const expNames = (manager.expressions || manager.definitions || []).map((e: any) => e.name || e);
                    setExpressions(expNames.length ? expNames : Object.keys(MANUAL_EXPRESSION_DATA));
                }

                setIsModelLoaded(true);
                setStatus('Listo');

            } catch (err: any) {
                console.error('❌ Error en Eleonor:', err);
                setError(err.message);
            }
        };

        const timer = setTimeout(init, 100);

        return () => {
            mounted = false;
            clearTimeout(timer);
            // NOTA: No destruimos Pixi aquí para evitar WebGL context lost en re-renders rápidos.
            // La destrucción solo debe ocurrir si el componente realmente se desmonta de forma definitiva.
        };
    }, []); // PERSISTENCIA TOTAL: El modelo se carga una vez y no se destruye.
    // Resizer
    useEffect(() => {
        const handleResize = () => {
            if (appRef.current) {
                appRef.current.renderer.resize(window.innerWidth, window.innerHeight);
            }
        };
        const handleMouseMove = (e: MouseEvent) => {
            // Normalizar coordenadas a [-1, 1]
            mousePos.current = {
                x: (e.clientX / window.innerWidth) * 2 - 1,
                y: (e.clientY / window.innerHeight) * 2 - 1
            };
            lastMoveTime.current = Date.now();
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (e.touches.length > 0) {
                const touch = e.touches[0];
                mousePos.current = {
                    x: (touch.clientX / window.innerWidth) * 2 - 1,
                    y: (touch.clientY / window.innerHeight) * 2 - 1
                };
                lastMoveTime.current = Date.now();
            }
        };

        const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
            // Beta: -180 a 180 (Inclinación adelante/atrás)
            // Gamma: -90 a 90 (Inclinación izquierda/derecha)
            if (e.beta !== null && e.gamma !== null) {
                // Normalizamos para que una inclinación de ~30 grados sea el máximo de mirada (1)
                const sens = 30;
                const dx = Math.max(-1, Math.min(1, e.gamma / sens));
                const dy = Math.max(-1, Math.min(1, (e.beta - 45) / sens)); // Ajustamos 45 deg como 'neutral'

                // Mezclamos un poco con la posición del mouse si existiera, 
                // pero en móvil el giroscopio domina.
                mousePos.current = { x: dx, y: dy };
            }
        };

        // Permisos para iOS (Requiere interacción de usuario usualmente, 
        // pero lo intentamos registrar o manejar vía primer toque)
        const requestGyroPermission = async () => {
            if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
                try {
                    const permission = await (DeviceOrientationEvent as any).requestPermission();
                    if (permission === 'granted') {
                        window.addEventListener('deviceorientation', handleDeviceOrientation);
                    }
                } catch (err) { console.error("Error pidiendo permiso de giro:", err); }
            } else {
                window.addEventListener('deviceorientation', handleDeviceOrientation);
            }
        };

        window.addEventListener('resize', handleResize);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('touchmove', handleTouchMove);
        window.addEventListener('touchstart', requestGyroPermission, { once: true });

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('deviceorientation', handleDeviceOrientation);
        };
    }, []);

    // Nota: El posicionamiento de cámara ahora ocurre automáticamente en el ticker vía updateCameraLerp

    // Gestión de Ticker (Pausa/Reanuda sin destruir)
    useEffect(() => {
        if (!appRef.current?.ticker) return;

        // Si estamos en INTRO_ACTIVE, el ticker DEBE correr
        if (isAuthorized || presence === 'INTRO_ACTIVE') {
            appRef.current.ticker.start();
        } else {
            appRef.current.ticker.stop();
        }
    }, [isAuthorized, isModelLoaded, presence]);

    const triggerTransition = (exp: string | null) => {
        pendingExp.current = exp;
        transitionState.current = 'EXITING';
    };

    // Eventos (LipSync, Expresiones)
    useEffect(() => {
        const handleLipSync = (e: any) => {
            currentVolume.current = e.detail?.volume || 0;
            freqBands.current = {
                bass: e.detail?.bass || 0,
                mid: e.detail?.mid || 0,
                high: e.detail?.high || 0
            };
        };
        const handleExpression = (e: any) => {
            const exp = e.detail?.expression;
            if (exp && exp !== activeExp) {
                triggerTransition(exp);
                setActiveExp(exp);
            }
        };
        window.addEventListener('avatar-speaking', handleLipSync);
        window.addEventListener('avatar-expression', handleExpression);
        return () => {
            window.removeEventListener('avatar-speaking', handleLipSync);
            window.removeEventListener('avatar-expression', handleExpression);
        };
    }, [isModelLoaded, activeExp]);

    // Loop de Animación (Internal Model Update)
    useEffect(() => {
        if (!isModelLoaded || !modelRef.current) return;
        const model = modelRef.current;
        const internalModel = model.internalModel;
        const core = internalModel.coreModel;
        const originalUpdate = internalModel.update;

        internalModel.update = function (dt: number, now: number) {
            const isIdle = presence === 'IDLE_VISIBLE' || presence === 'IDLE_HIDDEN';
            if (originalUpdate) originalUpdate.call(this, dt, now);

            if (appRef.current && modelRef.current) {
                updateCameraLerp(appRef.current, modelRef.current);
            }

            try {
                const lerpFactor = isIdle ? 0.08 : 0.15;

                // Lógica de expresiones
                if (transitionState.current === 'EXITING') {
                    let allNearZero = true;
                    Object.keys(currentExpParams.current).forEach(id => {
                        const next = (currentExpParams.current[id] || 0) * (1 - lerpFactor);
                        currentExpParams.current[id] = next;
                        if (Math.abs(next) > 0.01) allNearZero = false;
                    });
                    if (allNearZero) {
                        targetExpParams.current = pendingExp.current ? (MANUAL_EXPRESSION_DATA[pendingExp.current] || {}) : {};
                        transitionState.current = 'ENTERING';
                    }
                } else if (transitionState.current === 'ENTERING') {
                    let allNearTarget = true;
                    const allIds = new Set([...Object.keys(currentExpParams.current), ...Object.keys(targetExpParams.current)]);
                    allIds.forEach(id => {
                        const target = targetExpParams.current[id] || 0;
                        const current = currentExpParams.current[id] || 0;
                        const next = current + (target - current) * lerpFactor;
                        currentExpParams.current[id] = next;
                        if (Math.abs(target - next) > 0.01) allNearTarget = false;
                    });
                    if (allNearTarget) transitionState.current = 'STABLE';
                }

                // Parpadeo
                const blinkDt = (Date.now() - lastBlinkUpdate.current) / 1000;
                lastBlinkUpdate.current = Date.now();
                if (blinkState.current === 'OPEN' && Date.now() >= nextBlinkTime.current) blinkState.current = 'CLOSING';
                else if (blinkState.current === 'CLOSING') {
                    blinkProgress.current -= blinkDt * 10;
                    if (blinkProgress.current <= 0) { blinkProgress.current = 0; blinkState.current = 'CLOSED'; }
                } else if (blinkState.current === 'CLOSED' && Math.random() > 0.8) blinkState.current = 'OPENING';
                else if (blinkState.current === 'OPENING') {
                    blinkProgress.current += blinkDt * 6;
                    if (blinkProgress.current >= 1) {
                        blinkProgress.current = 1;
                        blinkState.current = 'OPEN';
                        // Gesto 5: Parpadeo reactivo (más rápido si hay tensión)
                        const tensionFactor = cognitiveState.tension > 0.6 ? 0.5 : 1.0;
                        nextBlinkTime.current = Date.now() + (2000 + Math.random() * 4000) * tensionFactor;
                    }
                }

                // LipSync
                vSmooth.current += (currentVolume.current - vSmooth.current) * 0.4;
                const mouthOpen = Math.min(1.0, Math.pow(vSmooth.current, 1.2));

                // LookAt Logic (Mouse Tracking)
                // Suavizado de la mirada y retorno a idle (3s delay)
                if (Date.now() - lastMoveTime.current > 3000) {
                    // Retorno más lento y orgánico (factor 0.02 ~ 3-4 segundos para retorno completo)
                    mousePos.current.x += (0 - mousePos.current.x) * 0.02;
                    mousePos.current.y += (0 - mousePos.current.y) * 0.02;
                }

                const lookFactorX = mousePos.current.x;
                const lookFactorY = mousePos.current.y;

                // 1. Pulso de Respiración (Gesto 5: Frecuencia reactiva al engagement/pulso)
                const breathFreq = isIdle ? (2000 / (0.5 + cognitiveState.engagement)) : 600;
                const breathValue = (Math.sin(now / breathFreq) + 1) / 2;

                // 2. Brisa Virtual (Gesto 5: Física de Segundo Orden de baja frecuencia)
                const breezeX = Math.sin(now / 4500) * 1.5;
                const breezeY = Math.cos(now / 6200) * 0.8;

                // --- 👁️ MIRADA HUMANA (V0.5) ---
                // 3. Saccades (Micro-movimientos de ojos)
                if (now - lastSaccadeTime.current > 500 + Math.random() * 2000) {
                    saccadePos.current = {
                        x: (Math.random() - 0.5) * 0.1,
                        y: (Math.random() - 0.5) * 0.1
                    };
                    lastSaccadeTime.current = now;
                }

                const finalLookX = lookFactorX + saccadePos.current.x;
                const finalLookY = lookFactorY + saccadePos.current.y;

                // --- 👄 LIP-SYNC FONÉTICO (V0.5) ---
                // ParamMouthForm controla si la boca está redonda (-1) o ancha (1)
                // Usamos las bandas de frecuencia: Agudos (High) suelen ser 'i'/'e', Graves (Mid/Bass) son 'o'/'u'
                const phoneticForm = (freqBands.current.high * 1.5) - (freqBands.current.mid * 1.2);
                const mouthForm = Math.max(-1, Math.min(1, phoneticForm));

                const finalParams: any = {
                    'ParamBreath': breathValue,
                    'ParamAngleX': (Math.sin(now / (isIdle ? 4000 : 2500)) * (isIdle ? 2 : 4)) + (lookFactorX * 25) + breezeX,
                    'ParamAngleY': (Math.cos(now / (isIdle ? 3000 : 1800)) * (isIdle ? 1 : 2)) - (lookFactorY * 15) + (cognitiveState.tension > 0.7 ? 10 : 0) + breezeY,

                    'ParamBodyAngleX': (lookFactorX * 10) + (breezeX * 0.5),
                    'ParamBodyAngleY': (cognitiveState.tension > 0.7 ? 5 : 0) + (breezeY * 0.3),

                    // Ojos (EyeBall X/Y) 
                    'ParamEyeBallX': finalLookX,
                    'ParamEyeBallY': -finalLookY,
                    'ParamEyeLOpen': blinkProgress.current,
                    'ParamEyeROpen': blinkProgress.current,
                    'ParamMouthOpenY': mouthOpen,
                    'ParamMouthForm': mouthForm
                };

                Object.keys(currentExpParams.current).forEach(id => {
                    finalParams[id] = (finalParams[id] || 0) + (currentExpParams.current[id] || 0);
                });

                Object.keys(finalParams).forEach(id => {
                    try { core.setParameterValueById(id, finalParams[id]); } catch (e) { }
                });

            } catch (e) { }
        };
        return () => { if (internalModel && originalUpdate) internalModel.update = originalUpdate; };
    }, [isModelLoaded, presence]);

    const cameraMode = getCameraMode();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const content = (
        <div
            ref={containerRef}
            className="w-full h-full relative pointer-events-none overflow-hidden"
            style={{
                position: 'fixed',
                inset: 0,
                // DINÁMICA DE CAPAS: 
                // 40 si el historial está abierto (detrás de la capa z-50 de Radix UI)
                // 250 en Intro/Guía (entre blur 220 y texto 300)
                // 150 en Asistente (detrás del Layout 200)
                zIndex: isHistoryOpen ? 40 : (presence === 'INTRO_ACTIVE' || presence === 'GUIDE_ACTIVE') ? 250 : 150,
                display: isModelLoaded ? 'block' : 'none'
            }}
        >
            <motion.div
                className="w-full h-full flex items-center justify-center transition-all duration-1000"
                initial={false}
                animate={{
                    opacity: CAMERA_PRESETS[cameraMode].opacity,
                    filter: isVisible ? `drop-shadow(0 0 35px ${cognitiveState.valence === 'positiva' ? 'rgba(34, 211, 238, 0.4)' : // Cian brillante
                        cognitiveState.valence === 'negativa' ? 'rgba(239, 68, 68, 0.4)' :  // Rojo suave
                            'rgba(181, 0, 209, 0.25)'                           // Violeta Eleonor
                        })` : 'none'
                }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                style={{ pointerEvents: CAMERA_PRESETS[cameraMode].opacity === 0 ? 'none' : 'auto' }}
            >
                <div
                    ref={viewportRef}
                    className="relative"
                    style={{
                        width: '100vw',
                        height: '100vh',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    {/* Gesto 4: Partículas y Entorno (Ambiente Digital) */}
                    {isVisible && [...Array(12)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute rounded-full bg-cyan-400/20 blur-[1px]"
                            style={{
                                width: Math.random() * 4 + 2,
                                height: Math.random() * 4 + 2,
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                            }}
                            animate={{
                                y: [0, -40, 0],
                                x: [0, Math.random() * 20 - 10, 0],
                                opacity: [0.2, 0.5, 0.2],
                            }}
                            transition={{
                                duration: 5 + Math.random() * 5,
                                repeat: Infinity,
                                ease: "linear"
                            }}
                        />
                    ))}
                </div>
            </motion.div>

            {/* Error & Loading */}
            {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-[110] p-6">
                    <div className="bg-red-500/20 border border-red-500 p-6 rounded-2xl backdrop-blur-xl text-center">
                        <p className="text-red-400 font-black mb-2 uppercase tracking-tighter">Fallo de Sistema</p>
                        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-red-500 text-white rounded-xl text-xs font-black uppercase">Reiniciar</button>
                    </div>
                </div>
            )}
            {isAuthorized && !isModelLoaded && !error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-10">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-cyan-500 border-t-transparent mb-4" />
                    <p className="text-[10px] font-black tracking-[0.2em] text-cyan-500 uppercase">{status}</p>
                </div>
            )}
        </div>
    );

    if (!isMounted) return null;

    // SIEMPRE PORTAL: Al usar un portal permanente evitamos el "pop" de re-montaje al cambiar de estados
    // Solo renderizamos si estamos autorizados o el modelo está cargado (para permitir el fade-out)
    const shouldRender = isAuthorized || isModelLoaded;
    if (!shouldRender) return null;

    return createPortal(content, document.body);
};

export default AvatarDisplay;

