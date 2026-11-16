"use client"

import React, { useState, useCallback, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  User,
  ClipboardList,
  Users,
  BarChart3,
  Save,
  FileClock,
  Trash2,
} from "lucide-react"
import {
  loadDraft,
  saveDraft,
  clearDraft,
  draftHasContent,
  formatDraftDate,
  type EvaluationDraft,
} from "@/lib/evaluation-draft"
import { Step1DatosBasicos, type DatosBasicosData } from "@/components/wizard-steps/step1-datos-basicos"
import { Step2Ead3, type Ead3Respuestas } from "@/components/wizard-steps/step2-ead3"
import { Step3Ecpp, type EcppRespuestas } from "@/components/wizard-steps/step3-ecpp"
import { Step4Resultados } from "@/components/wizard-steps/step4-resultados"
import { FileUpload, type UploadedFile } from "@/components/file-upload"
import {
  getEadItemsByEdad,
  ECPP_ITEMS,
  AREA_NAMES,
  clasificarPuntajeEAD,
  type ClasificacionDesarrollo,
} from "@/lib/evaluation-data"

const STEPS = [
  { id: 1, title: "Datos Básicos", icon: User },
  { id: 2, title: "EAD-3", icon: ClipboardList },
  { id: 3, title: "ECPP-P", icon: Users },
  { id: 4, title: "Resultados", icon: BarChart3 },
]

function crearDatosBasicosVacios(): DatosBasicosData {
  const hoy = new Date().toISOString().split("T")[0]
  return {
    departamento: "",
    distrito: "",
    nombre_edi: "",
    tipo_grupo: "",
    fecha_recoleccion: hoy,
    evaluador_id: "",
    nombre_nino: "",
    cedula_nino: "",
    id_nino: "",
    sexo: "",
    fecha_nacimiento: "",
    edad_meses: 0,
    rango_etario: "",
    asistencia_edi: "",
    id_cuidador: "",
    parentesco: "",
    edad_cuidador: 0,
    nivel_educativo: "",
    acepta_consentimiento: false,
  }
}

export function EvaluationWizard() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [adjuntos, setAdjuntos] = useState<UploadedFile[]>([])

  // Step 1: Datos basicos
  const [datosBasicos, setDatosBasicos] = useState<DatosBasicosData>(crearDatosBasicosVacios)

  // Step 2: EAD-3 respuestas
  const [ead3Respuestas, setEad3Respuestas] = useState<Ead3Respuestas>({})

  // Step 3: ECPP-P respuestas
  const [ecppRespuestas, setEcppRespuestas] = useState<EcppRespuestas>({})

  // Borrador: se guarda automaticamente en este dispositivo mientras se completa el formulario.
  // draftReady = false mientras hay un borrador pendiente de decidir (continuar / descartar),
  // para no sobrescribirlo con el formulario vacio.
  const [draftReady, setDraftReady] = useState(false)
  const [pendingDraft, setPendingDraft] = useState<EvaluationDraft | null>(null)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)

  useEffect(() => {
    const draft = loadDraft()
    if (draft && draftHasContent(draft)) {
      setPendingDraft(draft)
    } else {
      setDraftReady(true)
    }
  }, [])

  const draftData = useMemo(
    () => ({ currentStep, datosBasicos, ead3Respuestas, ecppRespuestas, adjuntos }),
    [currentStep, datosBasicos, ead3Respuestas, ecppRespuestas, adjuntos],
  )

  useEffect(() => {
    if (!draftReady || loading) return
    const timer = window.setTimeout(() => {
      if (draftHasContent(draftData)) {
        const savedAt = saveDraft(draftData)
        if (savedAt) setLastSavedAt(savedAt)
      }
    }, 600)
    return () => window.clearTimeout(timer)
  }, [draftData, draftReady, loading])

  const handleRestoreDraft = () => {
    if (!pendingDraft) return
    setDatosBasicos({ ...crearDatosBasicosVacios(), ...pendingDraft.datosBasicos })
    setEad3Respuestas(pendingDraft.ead3Respuestas || {})
    setEcppRespuestas(pendingDraft.ecppRespuestas || {})
    setAdjuntos(pendingDraft.adjuntos || [])
    setCurrentStep(Math.min(Math.max(pendingDraft.currentStep || 1, 1), STEPS.length))
    setLastSavedAt(pendingDraft.savedAt)
    setPendingDraft(null)
    setDraftReady(true)
    toast.success("Borrador recuperado")
  }

  const handleDiscardDraft = () => {
    if (!window.confirm("¿Descartar el borrador? Se perderán los datos cargados.")) return
    clearDraft()
    setPendingDraft(null)
    setLastSavedAt(null)
    setDraftReady(true)
  }

  const handleSaveDraftNow = () => {
    if (!draftHasContent(draftData)) {
      toast.error("Todavía no hay datos para guardar en el borrador.")
      return
    }
    const savedAt = saveDraft(draftData)
    if (savedAt) {
      setLastSavedAt(savedAt)
      toast.success("Borrador guardado. Puede cerrar y continuar después en este dispositivo.")
    } else {
      toast.error("No se pudo guardar el borrador en este navegador.")
    }
  }

  const handleNewEvaluation = () => {
    if (!window.confirm("¿Empezar una evaluación nueva? Se borrará el borrador actual.")) return
    clearDraft()
    setDatosBasicos(crearDatosBasicosVacios())
    setEad3Respuestas({})
    setEcppRespuestas({})
    setAdjuntos([])
    setCurrentStep(1)
    setLastSavedAt(null)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // Get EAD items based on child's age
  const eadItems = useMemo(() => {
    return getEadItemsByEdad(datosBasicos.edad_meses)
  }, [datosBasicos.edad_meses])

  // Calculate results
  const resultados = useMemo(() => {
    // EAD-3 por area
    const eadPorArea: Record<string, { correctos: number; total: number; clasificacion: ClasificacionDesarrollo }> = {}
    const areas = ["MG", "MF", "AL", "PS"] as const

    for (const area of areas) {
      const itemsArea = eadItems.filter(i => i.area === area)
      const correctos = itemsArea.reduce((sum, item) => sum + (ead3Respuestas[item.id] === 1 ? 1 : 0), 0)
      const total = itemsArea.length
      eadPorArea[area] = {
        correctos,
        total,
        clasificacion: clasificarPuntajeEAD(correctos, total),
      }
    }

    const eadTotalCorrectos = Object.values(eadPorArea).reduce((sum, a) => sum + a.correctos, 0)
    const eadTotalItems = Object.values(eadPorArea).reduce((sum, a) => sum + a.total, 0)

    // ECPP-P por dimension
    const ecppPorDimension: Record<string, { suma: number; items: number; promedio: number }> = {}
    const dimensiones = ["implicacion", "dedicacion", "ocio", "asesoramiento", "rol"] as const

    for (const dim of dimensiones) {
      const itemsDim = ECPP_ITEMS.filter(i => i.dimension === dim)
      const suma = itemsDim.reduce((s, item) => s + (ecppRespuestas[item.id] || 0), 0)
      ecppPorDimension[dim] = {
        suma,
        items: itemsDim.length,
        promedio: itemsDim.length > 0 ? suma / itemsDim.length : 0,
      }
    }

    const ecppTotal = Object.values(ecppPorDimension).reduce((sum, d) => sum + d.suma, 0)

    return {
      eadPorArea,
      eadTotalCorrectos,
      eadTotalItems,
      eadClasificacionGeneral: clasificarPuntajeEAD(eadTotalCorrectos, eadTotalItems),
      ecppPorDimension,
      ecppTotal,
      ecppPromedio: ECPP_ITEMS.length > 0 ? ecppTotal / ECPP_ITEMS.length : 0,
    }
  }, [eadItems, ead3Respuestas, ecppRespuestas])

  // Validation per step
  const canProceed = useCallback(() => {
    switch (currentStep) {
      case 1:
        return (
          datosBasicos.departamento &&
          datosBasicos.distrito &&
          datosBasicos.nombre_edi &&
          datosBasicos.tipo_grupo &&
          datosBasicos.fecha_recoleccion &&
          datosBasicos.evaluador_id &&
          datosBasicos.nombre_nino &&
          datosBasicos.sexo &&
          datosBasicos.fecha_nacimiento &&
          datosBasicos.rango_etario &&
          datosBasicos.asistencia_edi &&
          datosBasicos.id_cuidador &&
          datosBasicos.parentesco &&
          datosBasicos.edad_cuidador > 0 &&
          datosBasicos.nivel_educativo &&
          datosBasicos.acepta_consentimiento
        )
      case 2:
        // All EAD items must be answered
        return eadItems.every(item => ead3Respuestas[item.id] !== undefined)
      case 3:
        // All ECPP items must be answered
        return ECPP_ITEMS.every(item => ecppRespuestas[item.id] !== undefined)
      case 4:
        return true
      default:
        return false
    }
  }, [currentStep, datosBasicos, eadItems, ead3Respuestas, ecppRespuestas])

  const handleNext = () => {
    if (!canProceed()) {
      toast.error("Por favor, complete todos los campos obligatorios antes de continuar.")
      return
    }
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1)
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1)
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      // Generar ID aleatorio de 8 dígitos
      const idNinoGenerado = datosBasicos.id_nino || Math.floor(10000000 + Math.random() * 90000000).toString()
      
      const payload = {
        // Datos basicos
        departamento: datosBasicos.departamento,
        distrito: datosBasicos.distrito,
        nombre_edi: datosBasicos.nombre_edi,
        tipo_grupo: Number(datosBasicos.tipo_grupo),
        fecha_recoleccion: datosBasicos.fecha_recoleccion,
        evaluador_id: datosBasicos.evaluador_id,
        nombre_nino: datosBasicos.nombre_nino,
        cedula_nino: datosBasicos.cedula_nino || null,
        id_nino: idNinoGenerado,
        sexo: Number(datosBasicos.sexo),
        fecha_nacimiento: datosBasicos.fecha_nacimiento,
        edad_meses: datosBasicos.edad_meses,
        rango_etario: Number(datosBasicos.rango_etario),
        asistencia_edi: Number(datosBasicos.asistencia_edi),
        id_cuidador: datosBasicos.id_cuidador,
        parentesco: Number(datosBasicos.parentesco),
        edad_cuidador: datosBasicos.edad_cuidador,
        nivel_educativo: Number(datosBasicos.nivel_educativo),
        acepta_consentimiento: 1,
        // EAD-3 scores
        ead_motor: resultados.eadPorArea.MG?.correctos || 0,
        ead_lenguaje: resultados.eadPorArea.AL?.correctos || 0,
        ead_cognitivo: resultados.eadPorArea.MF?.correctos || 0,
        ead_socioemocional: resultados.eadPorArea.PS?.correctos || 0,
        ead_total: resultados.eadTotalCorrectos,
        // ECPP-P scores
        ecpp_vinculo: resultados.ecppPorDimension.dedicacion?.suma || 0,
        ecpp_estimulo: resultados.ecppPorDimension.implicacion?.suma || 0,
        ecpp_cuidados: resultados.ecppPorDimension.ocio?.suma || 0,
        ecpp_total: resultados.ecppTotal,
        // Adjuntos
        adjuntos,
      }

      const res = await fetch("/api/registros", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Error al guardar")
      }

      clearDraft()
      setDraftReady(false)
      toast.success("Evaluación guardada exitosamente")
      router.push("/datos")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al guardar la evaluación")
    } finally {
      setLoading(false)
    }
  }

  const progress = (currentStep / STEPS.length) * 100

  return (
    <div className="flex flex-col gap-6">
      {/* Borrador pendiente */}
      {pendingDraft && (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <FileClock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-medium">Tiene una evaluación sin terminar</p>
                <p className="text-sm text-muted-foreground">
                  {pendingDraft.datosBasicos.nombre_nino
                    ? `${pendingDraft.datosBasicos.nombre_nino} · `
                    : ""}
                  Paso {pendingDraft.currentStep} de {STEPS.length} · guardado el{" "}
                  {formatDraftDate(pendingDraft.savedAt)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={handleDiscardDraft} className="gap-2">
                <Trash2 className="h-4 w-4" />
                Descartar
              </Button>
              <Button type="button" onClick={handleRestoreDraft} className="gap-2">
                <ChevronRight className="h-4 w-4" />
                Continuar borrador
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Progress indicator */}
      <Card>
        <CardContent className="pt-6">
          <div className="mb-4">
            <Progress value={progress} className="h-2" />
          </div>
          <div className="flex justify-between">
            {STEPS.map((step) => {
              const Icon = step.icon
              const isActive = currentStep === step.id
              const isCompleted = currentStep > step.id
              return (
                <div
                  key={step.id}
                  className={`flex flex-col items-center gap-2 ${
                    isActive ? "text-primary" : isCompleted ? "text-primary/70" : "text-muted-foreground"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : isCompleted
                          ? "border-primary bg-primary/20 text-primary"
                          : "border-muted-foreground/30 bg-muted"
                    }`}
                  >
                    {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </div>
                  <span className="text-xs font-medium hidden sm:block">{step.title}</span>
                </div>
              )
            })}
          </div>
          {!pendingDraft && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
              <span className="text-xs text-muted-foreground">
                {lastSavedAt
                  ? `Borrador guardado automáticamente · ${formatDraftDate(lastSavedAt)}`
                  : "Los datos se guardan como borrador en este dispositivo mientras completa el formulario."}
              </span>
              <div className="flex gap-2">
                {lastSavedAt && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleNewEvaluation}
                    disabled={loading}
                    className="gap-1 text-muted-foreground"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Empezar de nuevo
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSaveDraftNow}
                  disabled={loading}
                  className="gap-1"
                >
                  <Save className="h-3.5 w-3.5" />
                  Guardar borrador
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {!pendingDraft && (
      <>
      {/* Step content */}
      <div className="min-h-[400px]">
        {currentStep === 1 && (
          <Step1DatosBasicos data={datosBasicos} onChange={setDatosBasicos} />
        )}
        {currentStep === 2 && (
          <Step2Ead3
            edadMeses={datosBasicos.edad_meses}
            respuestas={ead3Respuestas}
            onChange={setEad3Respuestas}
          />
        )}
        {currentStep === 3 && (
          <Step3Ecpp respuestas={ecppRespuestas} onChange={setEcppRespuestas} />
        )}
        {currentStep === 4 && (
          <div className="flex flex-col gap-6">
            <Step4Resultados
              datosBasicos={datosBasicos}
              resultados={resultados}
            />
            {/* Adjuntos section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Adjuntos (Opcional)</CardTitle>
                <CardDescription>Documentos y fotos asociados a esta evaluación</CardDescription>
              </CardHeader>
              <CardContent>
                <FileUpload files={adjuntos} onChange={setAdjuntos} />
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      <div className="flex justify-between gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 1 || loading}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </Button>

        {currentStep < 4 ? (
          <Button
            type="button"
            onClick={handleNext}
            disabled={!canProceed()}
            className="gap-2"
          >
            Siguiente
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Guardar Evaluación
              </>
            )}
          </Button>
        )}
      </div>
      </>
      )}
    </div>
  )
}
