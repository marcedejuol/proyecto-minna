"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { BookOpen, Download, FileJson, FileSpreadsheet, FileText, ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  COLUMN_GROUPS,
  buildCodebook,
  buildExport,
  buildRows,
  downloadFile,
  filterByFecha,
  getSelectedColumns,
  type ColumnGroupId,
  type ExportFormat,
  type Registro,
  type ValueMode,
} from "@/lib/export-data"

const DEFAULT_GROUPS: ColumnGroupId[] = ["registro", "nino", "cuidador", "ead", "ecpp"]

const FORMATS: { id: ExportFormat; label: string; hint: string; icon: typeof FileText }[] = [
  { id: "excel", label: "Excel (CSV ;)", hint: "Abre directo en Excel con configuración regional en español", icon: FileSpreadsheet },
  { id: "csv", label: "CSV estándar (,)", hint: "Para R, Python, SPSS, Stata, Google Sheets", icon: FileText },
  { id: "json", label: "JSON", hint: "Para integraciones y desarrollo", icon: FileJson },
]

export function DatosExport({ data, activeFilters }: { data: Registro[]; activeFilters: number }) {
  const [format, setFormat] = useState<ExportFormat>("excel")
  const [valueMode, setValueMode] = useState<ValueMode>("labels")
  const [groups, setGroups] = useState<ColumnGroupId[]>(DEFAULT_GROUPS)
  const [desde, setDesde] = useState("")
  const [hasta, setHasta] = useState("")

  const rangoInvalido = Boolean(desde && hasta && desde > hasta)
  const filtered = useMemo(() => filterByFecha(data, desde, hasta), [data, desde, hasta])
  const columns = useMemo(() => getSelectedColumns(groups), [groups])
  const preview = useMemo(() => buildRows(filtered.slice(0, 5), columns, valueMode), [filtered, columns, valueMode])

  const toggleGroup = (id: ColumnGroupId, checked: boolean) => {
    setGroups((prev) => {
      const next = checked ? [...prev, id] : prev.filter((g) => g !== id)
      // conserva el orden canónico de las secciones
      return COLUMN_GROUPS.map((g) => g.id).filter((g) => next.includes(g))
    })
  }

  const canExport = filtered.length > 0 && columns.length > 0 && !rangoInvalido

  const handleExport = () => {
    if (!canExport) return
    try {
      const file = buildExport(filtered, { format, valueMode, groups })
      downloadFile(file.content, file.filename, file.mime)
      toast.success(`Se exportaron ${filtered.length} registros`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo exportar")
    }
  }

  const handleCodebook = () => {
    const file = buildCodebook(groups, format === "csv" ? "csv" : "excel")
    downloadFile(file.content, file.filename, file.mime)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Opciones de exportación</CardTitle>
          <CardDescription>
            Se exportan los registros que coinciden con los filtros de arriba
            {activeFilters > 0 ? ` (${activeFilters} filtro${activeFilters > 1 ? "s" : ""} activo${activeFilters > 1 ? "s" : ""})` : ""}.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <section className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Formato</Label>
            <RadioGroup value={format} onValueChange={(v) => setFormat(v as ExportFormat)} className="gap-2">
              {FORMATS.map((f) => (
                <Label
                  key={f.id}
                  htmlFor={`format-${f.id}`}
                  className="flex cursor-pointer items-start gap-3 rounded-md border border-border p-3 font-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                >
                  <RadioGroupItem id={`format-${f.id}`} value={f.id} className="mt-0.5" />
                  <f.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="flex flex-col">
                    <span className="text-sm font-medium">{f.label}</span>
                    <span className="text-xs text-muted-foreground">{f.hint}</span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
          </section>

          <section className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Valores de variables categóricas</Label>
            <RadioGroup
              value={valueMode}
              onValueChange={(v) => setValueMode(v as ValueMode)}
              className="flex flex-wrap gap-4"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem id="vm-labels" value="labels" />
                <Label htmlFor="vm-labels" className="font-normal">Etiquetas (Femenino, Madre…)</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem id="vm-codes" value="codes" />
                <Label htmlFor="vm-codes" className="font-normal">Códigos (1, 2…)</Label>
              </div>
            </RadioGroup>
          </section>

          <section className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Fecha de recolección</Label>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex flex-col gap-1">
                <Label htmlFor="exp-desde" className="text-xs text-muted-foreground">Desde</Label>
                <Input id="exp-desde" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="h-9 max-w-40" />
              </div>
              <div className="flex flex-col gap-1">
                <Label htmlFor="exp-hasta" className="text-xs text-muted-foreground">Hasta</Label>
                <Input id="exp-hasta" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="h-9 max-w-40" />
              </div>
              {(desde || hasta) && (
                <Button variant="ghost" size="sm" className="h-9 text-xs" onClick={() => { setDesde(""); setHasta("") }}>
                  Quitar fechas
                </Button>
              )}
            </div>
            {rangoInvalido && <p className="text-xs text-destructive">La fecha &quot;desde&quot; es posterior a &quot;hasta&quot;.</p>}
          </section>

          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Columnas a incluir</Label>
              <span className="text-xs text-muted-foreground">{columns.length} columnas</span>
            </div>
            <div className="flex flex-col gap-2">
              {COLUMN_GROUPS.map((g) => {
                const checked = groups.includes(g.id)
                return (
                  <div key={g.id} className="flex items-start gap-3">
                    <Checkbox
                      id={`grp-${g.id}`}
                      checked={checked}
                      onCheckedChange={(v) => toggleGroup(g.id, v === true)}
                      className="mt-0.5"
                    />
                    <Label htmlFor={`grp-${g.id}`} className="flex cursor-pointer flex-col gap-0.5 font-normal">
                      <span className="flex items-center gap-2 text-sm">
                        {g.label}
                        {g.sensitive && <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />}
                      </span>
                      <span className="text-xs text-muted-foreground">{g.description}</span>
                    </Label>
                  </div>
                )
              })}
            </div>
            {groups.includes("personales") && (
              <p className="rounded-md border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
                El archivo incluirá nombres y cédulas de niños/as. Compártalo solo por canales seguros y con personas autorizadas.
              </p>
            )}
          </section>

          <p className="text-xs text-muted-foreground">
            Nota: los campos id_nino e id_cuidador pueden contener cédulas o nombres según cómo se cargaron.
          </p>

          <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
            <Button onClick={handleExport} disabled={!canExport} className="flex-1">
              <Download className="mr-2 h-4 w-4" />
              Exportar {filtered.length} registro{filtered.length === 1 ? "" : "s"}
            </Button>
            <Button variant="outline" onClick={handleCodebook} disabled={columns.length === 0}>
              <BookOpen className="mr-2 h-4 w-4" />
              Diccionario de variables
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base">Vista previa</CardTitle>
            <Badge variant="secondary">
              {Math.min(5, filtered.length)} de {filtered.length}
            </Badge>
          </div>
          <CardDescription>Primeras filas tal como quedarán en el archivo.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {filtered.length === 0 || columns.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted-foreground">
              {columns.length === 0 ? "Seleccione al menos una sección de columnas." : "No hay registros para exportar con los filtros actuales."}
            </p>
          ) : (
            <ScrollArea className="w-full">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    {columns.map((c) => (
                      <TableHead key={c.key} className="whitespace-nowrap font-mono text-xs">
                        {c.header}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.map((row, i) => (
                    <TableRow key={i}>
                      {columns.map((c) => (
                        <TableCell key={c.key} className="max-w-[200px] truncate whitespace-nowrap text-xs">
                          {row[c.header] ?? ""}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
