import { useState } from "react";
import { toast } from "sonner";
import { Check, Plus, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DIAS, type Dia, type Franja } from "@/lib/bandas";
import {
  FRANJA_HORAS,
  ORDEN_DIAS,
  ORDEN_FRANJAS,
  guardarHorario,
  restablecerHorario,
  tieneHorario,
  useHorario,
  type ClaseFija,
  type Horario,
} from "@/lib/horarios";
import { cn } from "@/lib/utils";

const corto = (d: Dia) => DIAS[d].slice(0, 3);

function Rejilla({ h, onToggle }: { h: Horario; onToggle?: (dia: Dia, franja: Franja) => void }) {
  const marcado = (d: Dia, f: Franja) => h.abierto.some((x) => x.dia === d && x.franja === f);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-separate border-spacing-1 text-sm">
        <thead>
          <tr>
            <th className="w-24" />
            {ORDEN_DIAS.map((d) => (
              <th key={d} scope="col" className="pb-1 font-semibold">
                {corto(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ORDEN_FRANJAS.map((f) => (
            <tr key={f}>
              <th scope="row" className="pr-2 text-left font-normal">
                <span className="font-semibold">{FRANJA_HORAS[f].texto}</span>
                <span className="block text-xs text-muted-foreground">
                  {FRANJA_HORAS[f].desde}–{FRANJA_HORAS[f].hasta}
                </span>
              </th>
              {ORDEN_DIAS.map((d) => {
                const on = marcado(d, f);
                const etiqueta = `${DIAS[d]} por la ${FRANJA_HORAS[f].texto.toLowerCase()}`;
                return (
                  <td key={d} className="p-0">
                    {onToggle ? (
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={etiqueta}
                        onClick={() => onToggle(d, f)}
                        className={cn(
                          "flex h-10 w-full items-center justify-center rounded-[10px] border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          on
                            ? "border-foreground bg-venue-tint"
                            : "border-dashed border-border hover:border-foreground",
                        )}
                      >
                        {on && <Check className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    ) : (
                      <span
                        className={cn(
                          "flex h-9 w-full items-center justify-center rounded-[10px]",
                          on ? "bg-venue-tint" : "bg-muted/60",
                        )}
                        title={on ? `Disponible: ${etiqueta}` : undefined}
                      >
                        {on ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only">Disponible {etiqueta}</span>
                          </>
                        ) : (
                          <span className="sr-only">No disponible {etiqueta}</span>
                        )}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ListaFijas({ fijas, onBorrar }: { fijas: ClaseFija[]; onBorrar?: (id: string) => void }) {
  const ordenadas = [...fijas].sort(
    (a, b) => ORDEN_DIAS.indexOf(a.dia) - ORDEN_DIAS.indexOf(b.dia) || a.hora.localeCompare(b.hora),
  );
  return (
    <ul className="divide-y divide-dotted">
      {ordenadas.map((f) => {
        const libres = f.plazas - f.ocupadas;
        return (
          <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="font-semibold">{f.titulo}</p>
              <p className="text-sm text-muted-foreground">
                Cada {DIAS[f.dia].toLowerCase()} · {f.hora} · {f.duracion.toLocaleString("es-ES")} h
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
                  libres > 0 ? "bg-venue-tint" : "bg-muted text-muted-foreground",
                )}
              >
                <Users className="h-3 w-3" aria-hidden="true" />
                {libres > 0
                  ? `${libres} ${libres === 1 ? "plaza libre" : "plazas libres"}`
                  : "Completa"}
              </span>
              {onBorrar && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Quitar ${f.titulo}`}
                  onClick={() => onBorrar(f.id)}
                >
                  <Trash2 />
                </Button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Horario en la ficha pública. */
export function HorarioPublico({ ownerId, esEscuela }: { ownerId: string; esEscuela: boolean }) {
  const h = useHorario(ownerId);
  return (
    <section className="mt-10 border-t border-dotted pt-8" aria-labelledby="horario-titulo">
      <h2 id="horario-titulo" className="text-2xl md:text-3xl">
        Horarios y disponibilidad
      </h2>
      {!tieneHorario(h) ? (
        <p className="mt-3 text-muted-foreground">
          {esEscuela ? "La escuela" : "Este profe"} aún no ha publicado sus horarios. Propón tú día
          y hora al pedir la clase.
        </p>
      ) : (
        <div className="mt-5 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
          {h.fijas.length > 0 && (
            <div>
              <h3 className="font-sans text-lg font-semibold">
                {esEscuela ? "Grupos y clases con horario fijo" : "Clases con horario fijo"}
              </h3>
              <ListaFijas fijas={h.fijas} />
            </div>
          )}
          {h.abierto.length > 0 && (
            <div>
              <h3 className="font-sans text-lg font-semibold">
                {h.fijas.length
                  ? "Clases sueltas: cuándo suele tener hueco"
                  : "Cuándo suele tener hueco"}
              </h3>
              <p className="mb-3 mt-1 text-sm text-muted-foreground">
                Elige día y hora dentro de estas franjas al pedir la clase y te confirmará.
              </p>
              <Rejilla h={h} />
            </div>
          )}
          {h.nota && <p className="rounded-[16px] bg-muted px-4 py-3 text-sm">{h.nota}</p>}
        </div>
      )}
    </section>
  );
}

const NUEVA = { titulo: "", dia: "martes" as Dia, hora: "18:00", duracion: 1, plazas: 1 };

/** Editar horarios desde «Mi espacio». */
export function EditorHorario({
  ownerId,
  esEscuela,
  ejemplo,
}: {
  ownerId: string;
  esEscuela: boolean;
  ejemplo: boolean;
}) {
  const h = useHorario(ownerId);
  const [nueva, setNueva] = useState(NUEVA);
  const guardar = (x: Horario) => guardarHorario(ownerId, x);

  function alternar(dia: Dia, franja: Franja) {
    const on = h.abierto.some((x) => x.dia === dia && x.franja === franja);
    guardar({
      ...h,
      abierto: on
        ? h.abierto.filter((x) => !(x.dia === dia && x.franja === franja))
        : [...h.abierto, { dia, franja }],
    });
  }

  function anadirFija(e: React.FormEvent) {
    e.preventDefault();
    if (!nueva.titulo.trim()) return;
    guardar({
      ...h,
      fijas: [
        ...h.fijas,
        {
          ...nueva,
          titulo: nueva.titulo.trim(),
          id: `fija-${Date.now().toString(36)}`,
          ocupadas: 0,
        },
      ],
    });
    setNueva(NUEVA);
    toast.success("Clase añadida a tu horario");
  }

  return (
    <div className="space-y-6">
      <p className="max-w-3xl text-muted-foreground">
        Puedes usar una forma o las dos: un <strong>horario abierto</strong> (las franjas en que
        aceptas clases y el alumno propone la hora) y <strong>clases con horario fijo</strong>{" "}
        (mismo día y hora cada semana, con plazas). Los alumnos lo ven en tu ficha y al pedir clase.
      </p>

      <div className="rounded-[24px] bg-card p-6 shadow-cassette">
        <h3 className="text-2xl">Horario abierto</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          Pulsa las franjas en las que aceptas clases sueltas.
        </p>
        <Rejilla h={h} onToggle={alternar} />
      </div>

      <div className="rounded-[24px] bg-card p-6 shadow-cassette">
        <h3 className="text-2xl">Clases con horario fijo</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {esEscuela
            ? "Tus grupos y cursos: día, hora y plazas."
            : "Por ejemplo, una clase en grupo que das siempre el mismo día."}
        </p>
        {h.fijas.length > 0 && (
          <div className="mt-3">
            <ListaFijas
              fijas={h.fijas}
              onBorrar={(id) => guardar({ ...h, fijas: h.fijas.filter((f) => f.id !== id) })}
            />
          </div>
        )}
        <form
          onSubmit={anadirFija}
          className="mt-4 grid gap-3 border-t border-dotted pt-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] lg:items-end"
        >
          <div className="sm:col-span-2 lg:col-span-1">
            <Label htmlFor="fija-titulo">Nombre de la clase</Label>
            <Input
              id="fija-titulo"
              required
              maxLength={80}
              placeholder="Ej.: Guitarra en grupo · iniciación"
              value={nueva.titulo}
              onChange={(e) => setNueva({ ...nueva, titulo: e.target.value })}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="fija-dia">Día</Label>
            <select
              id="fija-dia"
              value={nueva.dia}
              onChange={(e) => setNueva({ ...nueva, dia: e.target.value as Dia })}
              className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3"
            >
              {ORDEN_DIAS.map((d) => (
                <option key={d} value={d}>
                  {DIAS[d]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="fija-hora">Hora</Label>
            <Input
              id="fija-hora"
              type="time"
              required
              value={nueva.hora}
              onChange={(e) => setNueva({ ...nueva, hora: e.target.value })}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="fija-dur">Horas</Label>
            <Input
              id="fija-dur"
              type="number"
              min={0.5}
              max={4}
              step={0.5}
              value={nueva.duracion}
              onChange={(e) => setNueva({ ...nueva, duracion: Number(e.target.value) || 1 })}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="fija-plazas">Plazas</Label>
            <Input
              id="fija-plazas"
              type="number"
              min={1}
              max={30}
              value={nueva.plazas}
              onChange={(e) => setNueva({ ...nueva, plazas: Number(e.target.value) || 1 })}
              className="mt-2"
            />
          </div>
          <Button type="submit" variant="primary">
            <Plus /> Añadir
          </Button>
        </form>
      </div>

      <div className="rounded-[24px] bg-card p-6 shadow-cassette">
        <Label htmlFor="horario-nota" className="text-2xl font-display">
          Nota para los alumnos (opcional)
        </Label>
        <Textarea
          id="horario-nota"
          maxLength={200}
          placeholder="Ej.: En verano cambio de horario. Online me adapto más."
          value={h.nota}
          onChange={(e) => guardar({ ...h, nota: e.target.value })}
          className="mt-3"
        />
      </div>

      <p className="text-sm text-muted-foreground">
        Los cambios se guardan solos. En el prototipo se guardan en este navegador.
        {ejemplo && (
          <>
            {" "}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => restablecerHorario(ownerId)}
            >
              Volver al horario de ejemplo
            </button>
          </>
        )}
      </p>
    </div>
  );
}
