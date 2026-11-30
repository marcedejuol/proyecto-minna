// Utilidades puras para exportar registros (CSV / Excel / JSON) y su diccionario de variables.

export type ExportFormat = "excel" | "csv" | "json"
export type ValueMode = "labels" | "codes"

export type ColumnGroupId =
  | "registro"
  | "nino"
  | "personales"
  | "cuidador"
  | "ead"
  | "ecpp"
  | "metadatos"

type ColumnKind = "text" | "number" | "date" | "datetime" | "coded" | "adjuntos"

export interface ExportColumn {
  key: string
  header: string
  description: string
  group: ColumnGroupId
  kind: ColumnKind
  labels?: Record<number, string>
}

export const COLUMN_GROUPS: { id: ColumnGroupId; label: string; description: string; sensitive?: boolean }[] = [
  { id: "registro", label: "Identificación del registro", description: "ID, departamento, distrito, EDI, grupo, fecha, evaluador" },
  { id: "nino", label: "Datos del niño/a", description: "ID, sexo, fecha de nacimiento, edad, rango, asistencia" },
  {
    id: "personales",
    label: "Datos personales identificables",
    description: "Nombre y cédula del niño/a",
    sensitive: true,
  },
  { id: "cuidador", label: "Datos del cuidador/a", description: "ID, parentesco, edad, nivel educativo, consentimiento" },
  { id: "ead", label: "Puntajes EAD-3", description: "Motor, lenguaje, cognitivo, socioemocional y total" },
  { id: "ecpp", label: "Puntajes ECPP-p", description: "Vínculo, estímulo, cuidados y total" },
  { id: "metadatos", label: "Metadatos", description: "Fecha de carga y archivos adjuntos" },
]

export const SEXO_LABELS: Record<number, string> = { 1: "Masculino", 2: "Femenino" }
export const TIPO_GRUPO_LABELS: Record<number, string> = { 1: "Intervención", 2: "Control" }
export const RANGO_LABELS: Record<number, string> = {
  1: "0-11 meses",
  2: "12-23 meses",
  3: "24-35 meses",
  4: "36-47 meses",
  5: "48-59 meses",
  6: "60-72 meses",
}
export const ASISTENCIA_LABELS: Record<number, string> = { 0: "No asiste", 1: "Asiste", 2: "Itinerante" }
export const PARENTESCO_LABELS: Record<number, string> = { 1: "Madre", 2: "Padre", 3: "Tutor/a" }
export const NIVEL_LABELS: Record<number, string> = {
  1: "Ninguno",
  2: "Primaria",
  3: "Secundaria",
  4: "Terciaria/Universitaria",
}
export const CONSENTIMIENTO_LABELS: Record<number, string> = { 1: "Sí" }

export const EXPORT_COLUMNS: ExportColumn[] = [
  { key: "id_registro", header: "id_registro", description: "Identificador único del registro", group: "registro", kind: "number" },
  { key: "departamento", header: "departamento", description: "Departamento", group: "registro", kind: "text" },
  { key: "distrito", header: "distrito", description: "Distrito", group: "registro", kind: "text" },
  { key: "nombre_edi", header: "nombre_edi", description: "Nombre del Espacio de Desarrollo Infantil", group: "registro", kind: "text" },
  { key: "tipo_grupo", header: "tipo_grupo", description: "Tipo de grupo", group: "registro", kind: "coded", labels: TIPO_GRUPO_LABELS },
  { key: "fecha_recoleccion", header: "fecha_recoleccion", description: "Fecha de recolección (AAAA-MM-DD)", group: "registro", kind: "date" },
  { key: "evaluador_id", header: "evaluador_id", description: "Identificador del evaluador/a", group: "registro", kind: "text" },

  { key: "id_nino", header: "id_nino", description: "Identificador del niño/a", group: "nino", kind: "text" },
  { key: "sexo", header: "sexo", description: "Sexo del niño/a", group: "nino", kind: "coded", labels: SEXO_LABELS },
  { key: "fecha_nacimiento", header: "fecha_nacimiento", description: "Fecha de nacimiento (AAAA-MM-DD)", group: "nino", kind: "date" },
  { key: "edad_meses", header: "edad_meses", description: "Edad en meses a la fecha de recolección", group: "nino", kind: "number" },
  { key: "rango_etario", header: "rango_etario", description: "Rango etario", group: "nino", kind: "coded", labels: RANGO_LABELS },
  { key: "asistencia_edi", header: "asistencia_edi", description: "Asistencia al EDI", group: "nino", kind: "coded", labels: ASISTENCIA_LABELS },

  { key: "nombre_nino", header: "nombre_nino", description: "Nombre del niño/a", group: "personales", kind: "text" },
  { key: "cedula_nino", header: "cedula_nino", description: "Cédula del niño/a", group: "personales", kind: "text" },

  { key: "id_cuidador", header: "id_cuidador", description: "Identificador del cuidador/a", group: "cuidador", kind: "text" },
  { key: "parentesco", header: "parentesco", description: "Parentesco con el niño/a", group: "cuidador", kind: "coded", labels: PARENTESCO_LABELS },
  { key: "edad_cuidador", header: "edad_cuidador", description: "Edad del cuidador/a (años)", group: "cuidador", kind: "number" },
  { key: "nivel_educativo", header: "nivel_educativo", description: "Nivel educativo del cuidador/a", group: "cuidador", kind: "coded", labels: NIVEL_LABELS },
  { key: "acepta_consentimiento", header: "acepta_consentimiento", description: "Consentimiento informado", group: "cuidador", kind: "coded", labels: CONSENTIMIENTO_LABELS },

  { key: "ead_motor", header: "ead_motor", description: "EAD-3: puntaje área motora", group: "ead", kind: "number" },
  { key: "ead_lenguaje", header: "ead_lenguaje", description: "EAD-3: puntaje área lenguaje", group: "ead", kind: "number" },
  { key: "ead_cognitivo", header: "ead_cognitivo", description: "EAD-3: puntaje área cognitiva", group: "ead", kind: "number" },
  { key: "ead_socioemocional", header: "ead_socioemocional", description: "EAD-3: puntaje área socioemocional", group: "ead", kind: "number" },
  { key: "ead_total", header: "ead_total", description: "EAD-3: puntaje total", group: "ead", kind: "number" },

  { key: "ecpp_vinculo", header: "ecpp_vinculo", description: "ECPP-p: vínculo", group: "ecpp", kind: "number" },
  { key: "ecpp_estimulo", header: "ecpp_estimulo", description: "ECPP-p: estímulo", group: "ecpp", kind: "number" },
  { key: "ecpp_cuidados", header: "ecpp_cuidados", description: "ECPP-p: cuidados", group: "ecpp", kind: "number" },
  { key: "ecpp_total", header: "ecpp_total", description: "ECPP-p: puntaje total", group: "ecpp", kind: "number" },

  { key: "created_at", header: "fecha_carga", description: "Fecha y hora de carga en el sistema", group: "metadatos", kind: "datetime" },
  { key: "adjuntos", header: "adjuntos", description: "Archivos adjuntos (URLs separadas por \" | \")", group: "metadatos", kind: "adjuntos" },
]

export type Registro = Record<string, unknown>

export interface ExportOptions {
  format: ExportFormat
  valueMode: ValueMode
  groups: ColumnGroupId[]
}

function pad(n: number) {
  return String(n).padStart(2, "0")
}

/** Normaliza fechas tipo DATE (que pueden llegar como ISO con hora) a AAAA-MM-DD. */
export function toDateOnly(value: unknown): string {
  if (value === null || value === undefined || value === "") return ""
  const str = String(value)
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/)
  return match ? match[1] : str
}

function toDateTime(value: unknown): string {
  if (value === null || value === undefined || value === "") return ""
  const d = new Date(String(value))
  if (Number.isNaN(d.getTime())) return String(value)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function parseAdjuntos(value: unknown): { url?: string; name?: string }[] {
  if (!value) return []
  if (Array.isArray(value)) return value
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

export function getSelectedColumns(groups: ColumnGroupId[]): ExportColumn[] {
  const set = new Set(groups)
  return EXPORT_COLUMNS.filter((c) => set.has(c.group))
}

/** Valor "lógico" de una celda (sin formato de archivo). */
function cellValue(row: Registro, col: ExportColumn, valueMode: ValueMode): string | number | null {
  const raw = row[col.key]
  switch (col.kind) {
    case "date":
      return toDateOnly(raw) || null
    case "datetime":
      return toDateTime(raw) || null
    case "adjuntos": {
      const files = parseAdjuntos(raw)
      return files.length ? files.map((f) => f.url || f.name || "").filter(Boolean).join(" | ") : null
    }
    case "coded": {
      if (raw === null || raw === undefined || raw === "") return null
      const code = Number(raw)
      if (valueMode === "codes") return Number.isNaN(code) ? String(raw) : code
      return col.labels?.[code] ?? String(raw)
    }
    case "number": {
      if (raw === null || raw === undefined || raw === "") return null
      const n = Number(raw)
      return Number.isNaN(n) ? String(raw) : n
    }
    default:
      return raw === null || raw === undefined ? null : String(raw)
  }
}

export function buildRows(data: Registro[], columns: ExportColumn[], valueMode: ValueMode) {
  return data.map((row) => {
    const out: Record<string, string | number | null> = {}
    for (const col of columns) out[col.header] = cellValue(row, col, valueMode)
    return out
  })
}

function escapeCsvCell(value: string | number | null, separator: string, decimalComma: boolean): string {
  if (value === null || value === undefined) return ""
  let str: string
  if (typeof value === "number") {
    str = String(value)
    if (decimalComma) str = str.replace(".", ",")
  } else {
    str = value
    // Evita inyección de fórmulas al abrir en Excel / LibreOffice
    if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`
  }
  if (str.includes(separator) || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    str = `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function toCsv(rows: Record<string, string | number | null>[], columns: ExportColumn[], format: "excel" | "csv") {
  // "excel": separador ";" y coma decimal (configuración regional es-PY de Excel)
  const separator = format === "excel" ? ";" : ","
  const decimalComma = format === "excel"
  const lines = [columns.map((c) => escapeCsvCell(c.header, separator, false)).join(separator)]
  for (const row of rows) {
    lines.push(columns.map((c) => escapeCsvCell(row[c.header], separator, decimalComma)).join(separator))
  }
  // BOM para que Excel detecte UTF-8 (acentos, ñ)
  return "﻿" + lines.join("\r\n") + "\r\n"
}

export function buildExport(data: Registro[], options: ExportOptions) {
  const columns = getSelectedColumns(options.groups)
  const rows = buildRows(data, columns, options.valueMode)
  const date = new Date()
  const stamp = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

  if (options.format === "json") {
    return {
      content: JSON.stringify(rows, null, 2),
      mime: "application/json;charset=utf-8",
      filename: `minna-registros-${stamp}.json`,
    }
  }
  return {
    content: toCsv(rows, columns, options.format),
    mime: "text/csv;charset=utf-8",
    filename: `minna-registros-${stamp}${options.format === "excel" ? "-excel" : ""}.csv`,
  }
}

export function buildCodebook(groups: ColumnGroupId[], format: "excel" | "csv" = "excel") {
  const columns = getSelectedColumns(groups)
  const groupLabel = Object.fromEntries(COLUMN_GROUPS.map((g) => [g.id, g.label]))
  const cbColumns: ExportColumn[] = ["variable", "seccion", "descripcion", "tipo", "codigos"].map((h) => ({
    key: h,
    header: h,
    description: "",
    group: "registro",
    kind: "text",
  }))
  const kindLabel: Record<ColumnKind, string> = {
    text: "texto",
    number: "numérico",
    date: "fecha",
    datetime: "fecha y hora",
    coded: "categórico",
    adjuntos: "texto",
  }
  const rows = columns.map((c) => ({
    variable: c.header,
    seccion: groupLabel[c.group],
    descripcion: c.description,
    tipo: kindLabel[c.kind],
    codigos: c.labels
      ? Object.entries(c.labels)
          .map(([code, label]) => `${code} = ${label}`)
          .join("; ")
      : "",
  }))
  return {
    content: toCsv(rows, cbColumns, format),
    mime: "text/csv;charset=utf-8",
    filename: "minna-diccionario-variables.csv",
  }
}

export function filterByFecha(data: Registro[], desde: string, hasta: string) {
  if (!desde && !hasta) return data
  return data.filter((row) => {
    const f = toDateOnly(row.fecha_recoleccion)
    if (!f) return false
    if (desde && f < desde) return false
    if (hasta && f > hasta) return false
    return true
  })
}

export function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
