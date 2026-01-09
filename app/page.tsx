"use client"

import { useState, useEffect } from "react"
import { SidebarNavigation } from "@/components/layout/SidebarNavigation"
import { Achievements } from "@/components/dashboard/Achievements"
import { Profile } from "@/components/profile/Profile"
import { VirtualAssistant } from "@/components/avatar/VirtualAssistant"
import { SkillMap } from "@/components/dashboard/SkillMap"
import { Practice } from "@/components/dashboard/Practice"
import { LoginPage } from "@/components/auth/LoginPage"
import { Settings } from "@/components/profile/Settings"
import { BackgroundAnimation } from "@/components/shared/BackgroundAnimation"
import { Onboarding } from "@/components/onboarding/Onboarding"
import { useEleonor } from "@/contexts/eleonor-context"

// Importar AvatarDisplay lazy para usarlo en el grid
import dynamic from 'next/dynamic'
const AvatarDisplay = dynamic(() => import("@/components/avatar/AvatarDisplay"), { ssr: false })

export default function Home() {
  // Estado para controlar si el usuario está logueado
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  // Estado para controlar la página actual
  const [currentPage, setCurrentPage] = useState("skillmap")
  // Estado para controlar los componentes están cargados
  const [isLoaded, setIsLoaded] = useState(false)
  // Estado para el Onboarding
  const [showOnboarding, setShowOnboarding] = useState(false)

  const { hide: hideEleonor, setPage, preload } = useEleonor()

  // Sincronizamos la página actual con el contexto de Eleonor
  useEffect(() => {
    setPage(currentPage)
  }, [currentPage, setPage])

  // Aseguramos que los componentes están cargados
  useEffect(() => {
    setIsLoaded(true)
  }, [])

  const handleLogout = () => {
    setIsLoggedIn(false)
    setShowOnboarding(false)
    hideEleonor()
  }

  const handleLogin = () => {
    setIsLoggedIn(true)
    preload() // Iniciamos la precarga de Eleonor inmediatamente tras el login
    setShowOnboarding(true) // Iniciamos el onboarding tras el login
  }

  const handleOnboardingComplete = () => {
    setShowOnboarding(false)
    setCurrentPage("skillmap")
  }

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-transparent text-white relative overflow-hidden app-grid">
      <div className="zone-sidebar">
        <SidebarNavigation currentPage={currentPage} setCurrentPage={setCurrentPage} onLogout={handleLogout} />
      </div>

      <main className="zone-content p-4 md:p-8 relative z-10 w-full">
        {currentPage === "skillmap" && <SkillMap />}
        {currentPage === "achievements" && <Achievements />}
        {currentPage === "profile" && <Profile />}
        {currentPage === "assistant" && <VirtualAssistant />}
        {currentPage === "practice" && <Practice />}
        {currentPage === "settings" && <Settings />}
      </main>

      {/* Eleonor Zone: Solo renderizar aquí cuando está en modo 'side' */}
      <div className="zone-eleonor pointer-events-none md:pointer-events-auto">
        {/* Renderizamos AvatarDisplay aquí. El componente interno decidirá su visualización 
             pero ahora está anclado al grid en desktop */}
        <AvatarDisplay />
      </div>

      {/* Onboarding Overlay (Fixed sobre todo) */}
      {showOnboarding && <Onboarding onComplete={handleOnboardingComplete} />}
    </div>
  )
}