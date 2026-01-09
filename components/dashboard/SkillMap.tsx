"use client"

import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, BarChart, Bar, PieChart, Pie, Cell, Area, AreaChart
} from "recharts"
import {
  BarChart2, PieChartIcon, Activity, LineChartIcon,
  RefreshCw, GraduationCap, UserCircle, Target,
  TrendingUp, Clock, Info
} from "lucide-react"
import { useTheme } from "@/contexts/theme-context"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { MagicTitle } from "@/components/ui/magic-title"
import { BlurFade } from "@/components/ui/blur-fade"
import { MagicCard } from "@/components/ui/magic-card"
import { fetchUserSkills, UserSkill, fetchProgressHistory, fetchBenchmarking } from "@/lib/api/skills"


// --- CONSTANTES DE DATOS ---
const ACADEMIC_SKILLS = [
  { subject: "Comunicación", A: 7, fullMark: 10 },
  { subject: "Matemática", A: 8, fullMark: 10 },
  { subject: "Ciencia", A: 6, fullMark: 10 },
  { subject: "Tecnología", A: 9, fullMark: 10 },
  { subject: "Pensamiento Crítico", A: 7, fullMark: 10 },
  { subject: "Resolución de Problemas", A: 8, fullMark: 10 },
]

const PERSONAL_SKILLS = [
  { subject: "Música", A: 5, fullMark: 10 },
  { subject: "Deporte", A: 4, fullMark: 10 },
  { subject: "Actuación", A: 3, fullMark: 10 },
  { subject: "Liderazgo", A: 6, fullMark: 10 },
  { subject: "Trabajo en Equipo", A: 8, fullMark: 10 },
  { subject: "Creatividad", A: 7, fullMark: 10 },
]

const PROGRESS_HISTORY = [
  { name: "Ene", Comunicación: 3, Matemática: 5, Ciencia: 2, Tecnología: 4 },
  { name: "Feb", Comunicación: 4, Matemática: 5, Ciencia: 3, Tecnología: 5 },
  { name: "Mar", Comunicación: 5, Matemática: 6, Ciencia: 4, Tecnología: 6 },
  { name: "Abr", Comunicación: 5, Matemática: 7, Ciencia: 4, Tecnología: 7 },
  { name: "May", Comunicación: 6, Matemática: 7, Ciencia: 5, Tecnología: 8 },
  { name: "Jun", Comunicación: 7, Matemática: 8, Ciencia: 6, Tecnología: 9 },
]

const CLASS_COMPARISON = [
  { name: "Comunicación", Nivel: 7, Promedio: 5.5 },
  { name: "Matemática", Nivel: 8, Promedio: 6.2 },
  { name: "Ciencia", Nivel: 6, Promedio: 5.8 },
  { name: "Tecnología", Nivel: 9, Promedio: 7.1 },
  { name: "Música", Nivel: 5, Promedio: 4.3 },
  { name: "Deporte", Nivel: 4, Promedio: 6.5 },
]

const TIME_DISTRIBUTION = [
  { name: "Comunicación", value: 8, color: "#8B00FF" },
  { name: "Matemática", value: 6, color: "#00FFFF" },
  { name: "Ciencia", value: 4, color: "#3B82F6" },
  { name: "Tecnología", value: 6, color: "#6366F1" },
  { name: "Otras", value: 2, color: "#A855F7" },
]

// --- SUB-COMPONENTES ESTILIZADOS ---

const CustomTooltip = ({ active, payload, label, theme }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className={`p-4 rounded-2xl border border-white/10 backdrop-blur-xl shadow-2xl ${theme === 'dark' ? 'bg-black/80' : 'bg-white/80'
        }`}>
        <p className="text-xs font-black uppercase tracking-widest text-[#B500D1] mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
            <p className="text-xs font-bold text-white/80">
              {entry.name}: <span className="text-white">{entry.value}</span>
            </p>
          </div>
        ))}
      </div>
    )
  }
  return null
}

const ChartHeader = ({ title, description, icon: Icon }: any) => (
  <div className="flex items-start gap-4 mb-6">
    <div className="p-3 rounded-2xl bg-gradient-to-br from-[#B500D1]/20 to-cyan-500/20 border border-white/10 shadow-lg">
      <Icon className="w-6 h-6 text-[#B500D1]" />
    </div>
    <div className="flex flex-col">
      <h3 className="text-xl font-black text-white tracking-tight uppercase italic">{title}</h3>
      <p className="text-xs text-white/40 font-medium uppercase tracking-wider mt-1">{description}</p>
    </div>
  </div>
)

// --- COMPONENTE PRINCIPAL ---

export function SkillMap() {
  const [activeTab, setActiveTab] = useState("matrix")

  const [mounted, setMounted] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [skills, setSkills] = useState<UserSkill[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [benchmarking, setBenchmarking] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { theme } = useTheme()

  const loadSkills = useCallback(async () => {
    setLoading(true)
    try {
      const [skillsData, historyData, benchmarkingData] = await Promise.all([
        fetchUserSkills(),
        fetchProgressHistory(),
        fetchBenchmarking()
      ]);

      if (skillsData.length > 0) setSkills(skillsData);
      if (historyData.length > 0) setHistory(historyData);
      if (benchmarkingData.length > 0) setBenchmarking(benchmarkingData);
    } catch (e) {
      console.error("Error loading SkillMap data:", e);
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    setMounted(true)
    loadSkills()

    const handleUpdate = () => {
      console.log("🔄 SkillMap: Refrescando por evento externo...");
      loadSkills();
    };
    window.addEventListener('skills-updated', handleUpdate);
    return () => window.removeEventListener('skills-updated', handleUpdate);
  }, [loadSkills, refreshKey])


  // Utility to normalize strings for comparison (remove accents and casing)
  const normalize = (str: string) =>
    str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

  // Mapping DB skills to the Chart format
  const academicData = useMemo(() => {
    const categories = ["Comunicación", "Matemática", "Ciencia", "Tecnología"]
    return categories.map(cat => {
      const normalizedCat = normalize(cat);
      const skill = skills.find(s => normalize(s.area) === normalizedCat)

      return {
        subject: cat,
        A: skill ? skill.level / 10 : (ACADEMIC_SKILLS.find(m => normalize(m.subject) === normalizedCat)?.A || 0),
        fullMark: 10
      }
    })
  }, [skills])

  const softSkillsData = useMemo(() => {
    const categories = ["Pensamiento Crítico", "Metacognición", "Flexibilidad", "Autogestión"]
    return categories.map(cat => {
      const normalizedCat = normalize(cat);
      const skill = skills.find(s => normalize(s.area) === normalizedCat)

      return {
        subject: cat,
        A: skill ? skill.level / 10 : (PERSONAL_SKILLS.find(m => normalize(m.subject) === normalizedCat)?.A || 0),
        fullMark: 10
      }
    })
  }, [skills])


  const colors = useMemo(() => ({
    primary: "#B500D1",
    secondary: "#00FFFF",
    accent: "#8B00FF",
    grid: "rgba(255, 255, 255, 0.05)",
    text: "rgba(255, 255, 255, 0.6)",
  }), [])

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen p-4 md:p-12 bg-transparent relative overflow-hidden">
      {/* Fondo Ambientales */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#B500D1]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header Principal */}
      <BlurFade delay={0.1} inView>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16 relative z-10">
          <div className="flex flex-col gap-2">
            <MagicTitle variant="sparkles" className="text-4xl md:text-7xl tracking-[0.2em] font-black">
              SKILLMAP
            </MagicTitle>
            <div className="flex items-center gap-3 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full self-start backdrop-blur-md">
              <div className="w-2 h-2 rounded-full bg-[#B500D1] animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">Análisis en tiempo real habilitado</span>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={handleRefresh}
            className="group relative overflow-hidden bg-white/5 border-white/10 hover:border-[#B500D1]/50 text-white rounded-2xl h-14 px-8 transition-all duration-500 active:scale-95"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#B500D1]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <RefreshCw className={`w-4 h-4 mr-3 transition-transform duration-700 ${refreshKey ? 'rotate-180' : ''}`} />
            <span className="text-[11px] font-black uppercase tracking-[0.2em]">Actualizar Base de Datos</span>
          </Button>
        </div>
      </BlurFade>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full relative z-10">
        <TabsList className="mb-12 bg-white/5 border border-white/5 p-1.5 rounded-[2rem] flex flex-wrap h-auto gap-2 backdrop-blur-3xl inline-flex w-auto max-w-full">
          {[
            { id: 'matrix', icon: Activity, label: 'Matriz de Habilidades' },
            { id: 'progress', icon: LineChartIcon, label: 'Evolución Temporal' },
            { id: 'comparison', icon: BarChart2, label: 'Benchmarking' },
            { id: 'distribution', icon: PieChartIcon, label: 'Foco de Esfuerzo' }
          ].map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="data-[state=active]:bg-[#B500D1] data-[state=active]:text-white rounded-[1.5rem] px-8 py-3 text-[10px] font-black uppercase tracking-widest transition-all duration-500 gap-3 border border-transparent data-[state=active]:shadow-[0_0_20px_rgba(181,0,209,0.4)]"
            >
              <tab.icon size={16} />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + refreshKey}
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            {/* TABS CONTENT: MATRIX */}
            {activeTab === "matrix" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <MagicCard className="bg-white/5 backdrop-blur-3xl border-white/5 p-8 rounded-[2.5rem] relative overflow-hidden group">
                  <ChartHeader
                    title="Académico"
                    description="Distribución de competencias en áreas troncales"
                    icon={GraduationCap}
                  />
                  <div className="h-[400px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={academicData}>
                        <defs>
                          <linearGradient id="colorRadar" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#B500D1" stopOpacity={0.8} />
                            <stop offset="100%" stopColor="#00FFFF" stopOpacity={0.4} />
                          </linearGradient>
                        </defs>
                        <PolarGrid stroke={colors.grid} />
                        <PolarAngleAxis
                          dataKey="subject"
                          tick={{ fill: colors.text, fontSize: 10, fontWeight: 'bold' }}
                        />
                        <Radar
                          name="Nivel"
                          dataKey="A"
                          stroke="#B500D1"
                          strokeWidth={2}
                          fill="url(#colorRadar)"
                          fillOpacity={0.6}
                        />
                        <Tooltip content={<CustomTooltip theme={theme} />} />
                      </RadarChart>

                    </ResponsiveContainer>
                  </div>
                </MagicCard>

                <MagicCard className="bg-white/5 backdrop-blur-3xl border-white/5 p-8 rounded-[2.5rem] relative overflow-hidden group">
                  <ChartHeader
                    title="Soft Skills"
                    description="Atributos personales y sociales analizados"
                    icon={UserCircle}
                  />
                  <div className="h-[400px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={softSkillsData}>
                        <defs>
                          <linearGradient id="colorRadarSoft" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#8B00FF" stopOpacity={0.8} />
                            <stop offset="100%" stopColor="#B500D1" stopOpacity={0.4} />
                          </linearGradient>
                        </defs>
                        <PolarGrid stroke={colors.grid} />
                        <PolarAngleAxis
                          dataKey="subject"
                          tick={{ fill: colors.text, fontSize: 10, fontWeight: 'bold' }}
                        />
                        <Radar
                          name="Nivel"
                          dataKey="A"
                          stroke="#8B00FF"
                          strokeWidth={2}
                          fill="url(#colorRadarSoft)"
                          fillOpacity={0.6}
                        />
                        <Tooltip content={<CustomTooltip theme={theme} />} />
                      </RadarChart>

                    </ResponsiveContainer>
                  </div>
                </MagicCard>
              </div>
            )}

            {/* TABS CONTENT: PROGRESS */}
            {activeTab === "progress" && (
              <MagicCard className="bg-white/5 backdrop-blur-3xl border-white/5 p-10 rounded-[2.5rem]">
                <ChartHeader
                  title="Evolución de Aprendizaje"
                  description="Trayectoria histórica de rendimiento por semestre"
                  icon={TrendingUp}
                />
                <div className="h-[450px] w-full mt-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history.length > 0 ? history : PROGRESS_HISTORY} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                        {['Comunicación', 'Matemática', 'Ciencia', 'Tecnología'].map((key, i) => {
                          const colorsList = ["#B500D1", "#00FFFF", "#8B00FF", "#6366F1"];
                          return (
                            <linearGradient key={key} id={`color${key}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={colorsList[i]} stopOpacity={0.3} />
                              <stop offset="95%" stopColor={colorsList[i]} stopOpacity={0} />
                            </linearGradient>
                          )
                        })}
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: colors.text, fontSize: 11, fontWeight: '900' }}
                      />
                      <YAxis
                        domain={[0, 10]}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: colors.text, fontSize: 11, fontWeight: '900' }}
                      />
                      <Tooltip content={<CustomTooltip theme={theme} />} />
                      <Legend wrapperStyle={{ paddingTop: 40, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }} />
                      <Area type="monotone" dataKey="Comunicación" stroke="#B500D1" fillOpacity={1} fill="url(#colorComunicación)" strokeWidth={3} />
                      <Area type="monotone" dataKey="Matemática" stroke="#00FFFF" fillOpacity={1} fill="url(#colorMatemática)" strokeWidth={3} />
                      <Area type="monotone" dataKey="Ciencia" stroke="#8B00FF" fillOpacity={1} fill="url(#colorCiencia)" strokeWidth={3} />
                      <Area type="monotone" dataKey="Tecnología" stroke="#6366F1" fillOpacity={1} fill="url(#colorTecnología)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </MagicCard>
            )}

            {/* TABS CONTENT: COMPARISON */}
            {activeTab === "comparison" && (
              <MagicCard className="bg-white/5 backdrop-blur-3xl border-white/5 p-10 rounded-[2.5rem]">
                <ChartHeader
                  title="Análisis Comparativo"
                  description="Posicionamiento relativo frente a la media del sistema"
                  icon={Target}
                />
                <div className="h-[450px] w-full mt-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={benchmarking.length > 0 ? benchmarking : CLASS_COMPARISON} margin={{ top: 20, right: 30, left: 0, bottom: 0 }} barGap={12}>
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: colors.text, fontSize: 10, fontWeight: 'bold' }}
                      />
                      <YAxis
                        domain={[0, 10]}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: colors.text, fontSize: 11, fontWeight: '900' }}
                      />
                      <Tooltip content={<CustomTooltip theme={theme} />} />
                      <Legend wrapperStyle={{ paddingTop: 40, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }} />
                      <Bar
                        dataKey="Nivel"
                        name="Tu Rendimiento"
                        fill="#B500D1"
                        radius={[20, 20, 0, 0]}
                        barSize={35}
                      />
                      <Bar
                        dataKey="Promedio"
                        name="Media Global"
                        fill="rgba(255,255,255,0.08)"
                        radius={[20, 20, 0, 0]}
                        barSize={35}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </MagicCard>
            )}

            {/* TABS CONTENT: DISTRIBUTION */}
            {activeTab === "distribution" && (
              <MagicCard className="bg-white/5 backdrop-blur-3xl border-white/5 p-10 rounded-[2.5rem]">
                <ChartHeader
                  title="Distribución de Enfoque"
                  description="Inversión horaria semanal por clúster de conocimiento"
                  icon={Clock}
                />
                <div className="h-[500px] w-full mt-4 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={TIME_DISTRIBUTION}
                        cx="50%"
                        cy="50%"
                        innerRadius={110}
                        outerRadius={160}
                        paddingAngle={10}
                        dataKey="value"
                        stroke="none"
                      >
                        {TIME_DISTRIBUTION.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip theme={theme} />} />
                      <Legend
                        layout="vertical"
                        verticalAlign="middle"
                        align="right"
                        wrapperStyle={{ fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Centro del Donut */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none mt-12">
                    <p className="text-[10px] text-white/40 uppercase font-black tracking-widest leading-none mb-1">Total</p>
                    <p className="text-4xl font-black text-white italic tracking-tighter">26h</p>
                    <p className="text-[9px] text-[#B500D1] uppercase font-black tracking-[0.3em] mt-1">Semanales</p>
                  </div>
                </div>
              </MagicCard>
            )}
          </motion.div>
        </AnimatePresence>
      </Tabs>

      {/* Guía de Interpretación Inferior */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="mt-20 p-12 bg-white/5 backdrop-blur-[100px] border border-white/10 rounded-[3rem] shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-8 text-white/5 pointer-events-none">
          <Info size={120} strokeWidth={1} />
        </div>

        <div className="flex flex-col md:flex-row gap-12 relative z-10">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#B500D1]/20 rounded-full border border-[#B500D1]/20 mb-6">
              <span className="text-[9px] font-black uppercase tracking-widest text-[#B500D1]">Intelligence Insight</span>
            </div>
            <h3 className="text-3xl font-black text-white italic tracking-tighter mb-4 uppercase">Interpretación del SkillMap</h3>
            <p className="text-sm text-white/60 leading-relaxed font-medium">
              Tu SkillMap es un ecosistema dinámico que evoluciona con cada interacción. Está diseñado para proporcionarte una ventaja estratégica identificando no solo lo que sabes, sino cómo tu potencial se está expandiendo en múltiples dimensiones.
            </p>
          </div>

          <div className="flex-[2] grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "Matriz Radar",
                txt: "Permite ver el equilibrio entre tus fortalezas técnicas y tu inteligencia emocional.",
                color: "text-[#B500D1]"
              },
              {
                title: "Flujo Temporal",
                txt: "Detecta picos de aprendizaje e identifica cuándo necesitas un nuevo desafío.",
                color: "text-cyan-400"
              },
              {
                title: "Benchmark",
                txt: "Comprende tu posición respecto a los niveles globales para optimizar tu especialización.",
                color: "text-purple-400"
              },
              {
                title: "Foco Semanal",
                txt: "Optimiza tu activo más valioso: el tiempo. Ajusta tus prioridades para un crecimiento acelerado.",
                color: "text-emerald-400"
              }
            ].map((item, i) => (
              <div key={i} className="p-6 bg-white/5 border border-white/5 rounded-3xl hover:bg-white/10 transition-colors duration-500 group">
                <h4 className={`font-black uppercase tracking-widest text-[11px] mb-2 ${item.color} group-hover:scale-105 transition-transform origin-left`}>
                  {item.title}
                </h4>
                <p className="text-[11px] text-white/40 leading-relaxed font-bold tracking-tight">
                  {item.txt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
