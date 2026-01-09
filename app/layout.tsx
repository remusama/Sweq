import "./globals.css"
import { ThemeProvider } from "@/contexts/theme-context"
import { EleonorProvider } from "@/contexts/eleonor-context"
import { ClientLayout } from "@/components/layout/ClientLayout"

export const metadata = {
  title: "SkillTech - Plataforma de aprendizaje",
  description: "Plataforma de aprendizaje y gestión de habilidades",
  generator: 'v0.app',
  icons: {
    icon: '/placeholder-logo.png',
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <ThemeProvider>
          <EleonorProvider>
            <ClientLayout>{children}</ClientLayout>
          </EleonorProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
