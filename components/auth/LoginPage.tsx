"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Particles } from "@/components/ui/particles"
import Image from "next/image"

export function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [isRegister, setIsRegister] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulación de carga
    setTimeout(() => {
      setIsLoading(false)
      onLogin()
    }, 1500)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0121] p-4 relative overflow-hidden z-[300]">
      {/* Background Particles */}
      <Particles
        className="absolute inset-0"
        quantity={200}
        ease={80}
        color="#B500D1"
        refresh={false}
      />

      <div className="w-full max-w-md relative z-10">
        {/* Logo and Title */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative w-16 h-16 mb-2">
            <Image
              src="/new-logo.png"
              alt="SkillMeter Logo"
              fill
              className="object-contain drop-shadow-[0_0_20px_rgba(181,0,209,0.6)]"
            />
          </div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-[#B500D1] via-[#D100B5] to-[#FFFFFF] bg-clip-text text-transparent tracking-tighter">
            SkillTech
          </h1>
          <p className="text-[#B500D1]/60 text-[10px] uppercase tracking-[0.4em] font-black mt-2">Learning Ecosystem</p>
        </div>

        <Card className="border-white/10 bg-[#20144F]/40 backdrop-blur-3xl shadow-[0_30px_60px_rgba(0,0,0,0.4)] border-t-[#B500D1]/30">
          <CardHeader>
            <CardTitle className="text-white">{isRegister ? "Crear cuenta" : "Iniciar sesión"}</CardTitle>
            <CardDescription className="text-white/50">
              {isRegister
                ? "Crea una cuenta para comenzar a usar SkillTech"
                : "Ingresa tus credenciales para acceder a tu cuenta"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-white/70 text-xs font-bold uppercase tracking-widest">Nombre completo</Label>
                  <Input
                    id="name"
                    placeholder="Ingresa tu nombre"
                    className="bg-white/5 border-white/10 text-white focus:border-[#B500D1]/50 transition-all h-12 rounded-xl"
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/70 text-xs font-bold uppercase tracking-widest">Correo electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  className="bg-white/5 border-white/10 text-white focus:border-cyan-500/50 transition-colors"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-white/70 text-xs font-bold uppercase tracking-widest">Contraseña</Label>
                  {!isRegister && (
                    <a href="#" className="text-[10px] text-[#B500D1] hover:text-white transition-colors uppercase tracking-widest font-black">
                      ¿Olvidaste?
                    </a>
                  )}
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="bg-white/5 border-white/10 text-white focus:border-[#B500D1]/50 transition-all h-12 rounded-xl"
                  required
                />
              </div>

              {isRegister && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-white/70 text-xs font-bold uppercase tracking-widest">Confirmar contraseña</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    className="bg-white/5 border-white/10 text-white focus:border-[#B500D1]/50 transition-all h-12 rounded-xl"
                    required
                  />
                </div>
              )}

              <Button type="submit" className="w-full h-12 bg-[#8B00FF] hover:bg-[#9D00FF] text-white font-black uppercase tracking-[0.2em] transition-all duration-500 shadow-xl shadow-[#8B00FF]/20 rounded-xl mt-4" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    {isRegister ? "Creando cuenta..." : "Iniciando sesión..."}
                  </>
                ) : (
                  <>{isRegister ? "Crear cuenta" : "Iniciar sesión"}</>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="text-sm text-center w-full">
              {isRegister ? (
                <p className="text-gray-400">
                  ¿Ya tienes una cuenta?{" "}
                  <button onClick={() => setIsRegister(false)} className="text-cyan-400 hover:underline">
                    Inicia sesión
                  </button>
                </p>
              ) : (
                <p className="text-gray-400">
                  ¿No tienes una cuenta?{" "}
                  <button onClick={() => setIsRegister(true)} className="text-cyan-400 hover:underline">
                    Regístrate
                  </button>
                </p>
              )}
            </div>

            <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/5"></span>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-[#000008] px-2 text-gray-500">O continúa con</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full pb-4">
              <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 text-white">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Google
              </Button>
              <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 text-white">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
                Facebook
              </Button>
            </div>

            <div className="pt-4 border-t border-white/5 w-full flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-500 hover:text-cyan-400 hover:bg-cyan-400/10 text-[9px] uppercase tracking-[0.2em] transition-colors"
                onClick={() => onLogin()}
              >
                DEBUG: Skip Login
              </Button>
            </div>
          </CardFooter>
        </Card>

        <p className="text-center text-gray-600 text-[10px] mt-8 uppercase tracking-widest">© 2025 SkillTech. Learning Ecosystem.</p>
      </div>
    </div>
  )
}
