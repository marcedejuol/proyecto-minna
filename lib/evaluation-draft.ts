import type { DatosBasicosData } from "@/components/wizard-steps/step1-datos-basicos"
import type { Ead3Respuestas } from "@/components/wizard-steps/step2-ead3"
import type { EcppRespuestas } from "@/components/wizard-steps/step3-ecpp"
import type { UploadedFile } from "@/components/file-upload"

// Borrador de evaluacion guardado en el navegador (localStorage) del dispositivo.
// Se guarda solo mientras se completa el formulario y se borra al guardar la evaluacion.
const DRAFT_KEY = "minna:borrador-evaluacion:v1"

export interface EvaluationDraft {
  version: 1
  savedAt: string
  currentStep: number
  datosBasicos: DatosBasicosData
  ead3Respuestas: Ead3Respuestas
  ecppRespuestas: EcppRespuestas
  adjuntos: UploadedFile[]
}

export function loadDraft(): EvaluationDraft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const draft = JSON.parse(raw) as EvaluationDraft
    if (draft?.version !== 1 || !draft.datosBasicos) return null
    return draft
  } catch {
    return null
  }
}

export function saveDraft(draft: Omit<EvaluationDraft, "version" | "savedAt">): string | null {
  try {
    const savedAt = new Date().toISOString()
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, version: 1, savedAt }))
    return savedAt
  } catch {
    return null
  }
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY)
  } catch {
    // ignorar
  }
}

// Evita guardar un borrador cuando el formulario esta vacio (solo con valores por defecto).
export function draftHasContent(draft: Omit<EvaluationDraft, "version" | "savedAt">): boolean {
  const d = draft.datosBasicos
  const basicosConDatos = Object.entries(d).some(([key, value]) => {
    if (key === "fecha_recoleccion") return false
    if (typeof value === "string") return value.trim() !== ""
    if (typeof value === "number") return value > 0
    if (typeof value === "boolean") return value
    return false
  })
  return (
    basicosConDatos ||
    Object.keys(draft.ead3Respuestas).length > 0 ||
    Object.keys(draft.ecppRespuestas).length > 0 ||
    draft.adjuntos.length > 0
  )
}

export function formatDraftDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("es-PY", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return iso
  }
}
