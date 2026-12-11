import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { NecesitasEntrar } from "@/components/ModoEjemplo";
import { FilterChip } from "@/components/Cassette";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { puedeCrearBanda, useCuenta } from "@/lib/cuenta";
import {
  DIAS,
  EDADES,
  ESTILOS,
  FRANJAS,
  INSTRUMENTOS,
  NIVELES,
  OBJETIVOS,
  REPERTORIO,
  crearBanda,
  type Banda,
  type Dia,
  type Franja,
  type Nivel,
} from "@/lib/bandas";

export const Route = createFileRoute("/crear-banda")({
  head: () => ({ meta: [{ title: "Crear mi banda — ¿tocamos?" }] }),
  component: CrearBanda,
});

const toggle = <T,>(lista: T[], v: T) =>
  lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v];

function Bloque({
  n,
  titulo,
  ayuda,
  children,
}: {
  n: number;
  titulo: string;
  ayuda?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[24px] bg-card p-6 shadow-cassette">
      <h2 className="text-2xl">
        {n} · {titulo}
      </h2>
      {ayuda && <p className="mt-1 text-sm text-muted-foreground">{ayuda}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function CrearBanda() {
  const { data: cuenta, isPending } = useCuenta();
  const navigate = useNavigate();
  const [f, setF] = useState({
    nombre: "",
    descripcion: "",
    ciudad: "",
    zona: "",
    estilos: [] as string[],
    referentes: "",
    nivel: "inicial" as Nivel,
    miembros: 1,
    cubiertos: [] as string[],
    buscan: [] as { instrumento: string; nivel: Nivel }[],
    objetivos: [] as string[],
    repertorio: "versiones" as Banda["repertorio"],
    local: false,
    edad: "Todas las edades",
    disponibilidad: [] as { dia: Dia; franja: Franja }[],
    escuela: false,
  });
  const [nuevo, setNuevo] = useState({ instrumento: INSTRUMENTOS[0]!, nivel: "inicial" as Nivel });

  if (isPending)
    return (
      <div>
        <SiteHeader />
        <main className="page-width py-14">Cargando…</main>
      </div>
    );
  if (!cuenta)
    return (
      <NecesitasEntrar
        titulo="Crea tu banda"
        texto="Para publicar una banda necesitas una cuenta de alumno, profe o escuela."
      />
    );
  if (!puedeCrearBanda(cuenta))
    return (
      <div>
        <SiteHeader />
        <main className="page-width py-14 text-center">
          <h1 className="text-3xl">Las bandas son para músicos</h1>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Para crear una banda necesitas una cuenta de alumno, profe o escuela.
          </p>
        </main>
      </div>
    );
  const esProfe = cuenta!.roles.includes("profesor");

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!f.estilos.length) return void toast.error("Elige al menos un estilo");
    if (!f.disponibilidad.length) return void toast.error("Indica cuándo podéis ensayar");
    const b = crearBanda({
      nombre: f.nombre.trim(),
      descripcion: f.descripcion.trim(),
      ciudad: f.ciudad.trim(),
      zona: f.zona.trim(),
      estilos: f.estilos,
      referentes: f.referentes
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      nivel: f.nivel,
      miembros: f.miembros,
      cubiertos: f.cubiertos,
      buscan: f.buscan,
      objetivos: f.objetivos,
      repertorio: f.repertorio,
      local: f.local,
      edad: f.edad,
      disponibilidad: f.disponibilidad,
      ...(f.escuela ? { escuela: cuenta!.nombre } : {}),
      creadorId: cuenta!.id,
      creadorNombre: cuenta!.nombre,
      contacto: cuenta!.email,
    });
    toast.success("¡Banda creada!");
    navigate({ to: "/banda/$id", params: { id: b.id } });
  }

  const tieneHueco = (d: Dia, fr: Franja) =>
    f.disponibilidad.some((x) => x.dia === d && x.franja === fr);

  return (
    <div>
      <SiteHeader />
      <main className="page-width py-10 md:py-14">
        <Link to="/mis-bandas" className="text-sm font-semibold underline">
          ← Mis bandas
        </Link>
        <h1 className="mt-4 text-4xl md:text-5xl">Crea tu banda</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Cuéntanos cómo es la banda y a quién buscáis. Los músicos podrán pedir unirse y tú decides
          a quién aceptas. Al aceptar, se abre un chat entre vosotros.
        </p>
        <form onSubmit={guardar} className="mt-8 grid max-w-3xl gap-6">
          {esProfe && (
            <fieldset className="rounded-[24px] bg-card p-6 shadow-cassette">
              <legend className="sr-only">¿Para qué es la banda?</legend>
              <h2 className="text-2xl">¿Para qué es la banda?</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    v: false,
                    t: "Para tocar yo",
                    d: "Busco músicos con los que tocar, como un miembro más de la banda.",
                  },
                  {
                    v: true,
                    t: "Para enseñar: banda de alumnos",
                    d: "La diriges tú. Los alumnos piden unirse y aprenden a tocar en grupo contigo.",
                  },
                ].map((o) => (
                  <label
                    key={o.t}
                    className={`cursor-pointer rounded-[18px] border-2 p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${f.escuela === o.v ? "border-foreground bg-band-tint" : "border-border hover:border-foreground"}`}
                  >
                    <input
                      type="radio"
                      name="cb-proposito"
                      className="sr-only"
                      checked={f.escuela === o.v}
                      onChange={() => setF({ ...f, escuela: o.v })}
                    />
                    <span className="block font-semibold">{o.t}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{o.d}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <Bloque n={1} titulo="La banda">
            <div>
              <Label htmlFor="cb-nombre">Nombre</Label>
              <Input
                id="cb-nombre"
                required
                value={f.nombre}
                onChange={(e) => setF({ ...f, nombre: e.target.value })}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="cb-desc">Descripción</Label>
              <Textarea
                id="cb-desc"
                required
                maxLength={500}
                placeholder="Quiénes sois, cuánto lleváis tocando, qué os gustaría conseguir…"
                value={f.descripcion}
                onChange={(e) => setF({ ...f, descripcion: e.target.value })}
                className="mt-2"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cb-ciudad">Ciudad</Label>
                <Input
                  id="cb-ciudad"
                  required
                  value={f.ciudad}
                  onChange={(e) => setF({ ...f, ciudad: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="cb-zona">Zona o barrio</Label>
                <Input
                  id="cb-zona"
                  required
                  value={f.zona}
                  onChange={(e) => setF({ ...f, zona: e.target.value })}
                  className="mt-2"
                />
              </div>
            </div>
          </Bloque>

          <Bloque n={2} titulo="Vuestra música">
            <div>
              <Label>Estilos</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ESTILOS.map((e) => (
                  <FilterChip
                    key={e}
                    track="bandas"
                    active={f.estilos.includes(e)}
                    onClick={() => setF({ ...f, estilos: toggle(f.estilos, e) })}
                  >
                    {e}
                  </FilterChip>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="cb-ref">Grupos de referencia</Label>
              <Input
                id="cb-ref"
                placeholder="Separados por comas: The Strokes, Vetusta Morla…"
                value={f.referentes}
                onChange={(e) => setF({ ...f, referentes: e.target.value })}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Qué tocáis</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(REPERTORIO) as Banda["repertorio"][]).map((r) => (
                  <FilterChip
                    key={r}
                    track="bandas"
                    active={f.repertorio === r}
                    onClick={() => setF({ ...f, repertorio: r })}
                  >
                    {REPERTORIO[r]}
                  </FilterChip>
                ))}
              </div>
            </div>
            <div>
              <Label>Qué queréis</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {OBJETIVOS.map((o) => (
                  <FilterChip
                    key={o}
                    track="bandas"
                    active={f.objetivos.includes(o)}
                    onClick={() => setF({ ...f, objetivos: toggle(f.objetivos, o) })}
                  >
                    {o}
                  </FilterChip>
                ))}
              </div>
            </div>
          </Bloque>

          <Bloque n={3} titulo="Quiénes sois">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cb-miembros">Cuántos sois ahora</Label>
                <Input
                  id="cb-miembros"
                  type="number"
                  min={1}
                  max={12}
                  value={f.miembros}
                  onChange={(e) => setF({ ...f, miembros: Number(e.target.value) })}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="cb-edad">Edad</Label>
                <select
                  id="cb-edad"
                  value={f.edad}
                  onChange={(e) => setF({ ...f, edad: e.target.value })}
                  className="mt-2 w-full px-3"
                >
                  {EDADES.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <Label>Nivel de la banda</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(NIVELES) as Nivel[]).map((n) => (
                  <FilterChip
                    key={n}
                    track="bandas"
                    active={f.nivel === n}
                    onClick={() => setF({ ...f, nivel: n })}
                  >
                    {NIVELES[n]}
                  </FilterChip>
                ))}
              </div>
            </div>
            <div>
              <Label>Instrumentos que ya tenéis</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {INSTRUMENTOS.map((i) => (
                  <FilterChip
                    key={i}
                    track="bandas"
                    active={f.cubiertos.includes(i)}
                    onClick={() => setF({ ...f, cubiertos: toggle(f.cubiertos, i) })}
                  >
                    {i}
                  </FilterChip>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={f.local}
                onChange={(e) => setF({ ...f, local: e.target.checked })}
              />
              Tenemos local de ensayo
            </label>
          </Bloque>

          <Bloque
            n={4}
            titulo="A quién buscáis"
            ayuda="Añade cada instrumento con el nivel que buscáis."
          >
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <Label htmlFor="cb-busca-i">Instrumento</Label>
                <select
                  id="cb-busca-i"
                  value={nuevo.instrumento}
                  onChange={(e) => setNuevo({ ...nuevo, instrumento: e.target.value })}
                  className="mt-2 px-3"
                >
                  {INSTRUMENTOS.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="cb-busca-n">Nivel</Label>
                <select
                  id="cb-busca-n"
                  value={nuevo.nivel}
                  onChange={(e) => setNuevo({ ...nuevo, nivel: e.target.value as Nivel })}
                  className="mt-2 px-3"
                >
                  {(Object.keys(NIVELES) as Nivel[]).map((n) => (
                    <option key={n} value={n}>
                      {NIVELES[n]}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  !f.buscan.some((x) => x.instrumento === nuevo.instrumento) &&
                  setF({ ...f, buscan: [...f.buscan, nuevo] })
                }
              >
                <Plus /> Añadir
              </Button>
            </div>
            {f.buscan.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {f.buscan.map((x) => (
                  <li
                    key={x.instrumento}
                    className="flex items-center gap-2 rounded-full bg-band-tint px-4 py-2 text-sm font-semibold"
                  >
                    {x.instrumento} · {NIVELES[x.nivel].toLowerCase()}
                    <button
                      type="button"
                      aria-label={`Quitar ${x.instrumento}`}
                      onClick={() =>
                        setF({
                          ...f,
                          buscan: f.buscan.filter((y) => y.instrumento !== x.instrumento),
                        })
                      }
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>

          <Bloque n={5} titulo="Cuándo ensayáis" ayuda="Marca los huecos en los que podéis quedar.">
            <div className="overflow-x-auto">
              <table className="text-sm">
                <thead>
                  <tr>
                    <th />
                    {(Object.keys(FRANJAS) as Franja[]).map((fr) => (
                      <th key={fr} className="px-3 py-1 font-semibold capitalize">
                        {FRANJAS[fr]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(Object.keys(DIAS) as Dia[]).map((d) => (
                    <tr key={d}>
                      <td className="pr-3 font-semibold">{DIAS[d]}</td>
                      {(Object.keys(FRANJAS) as Franja[]).map((fr) => (
                        <td key={fr} className="px-3 py-1 text-center">
                          <input
                            type="checkbox"
                            aria-label={`${DIAS[d]} por la ${FRANJAS[fr]}`}
                            checked={tieneHueco(d, fr)}
                            onChange={() =>
                              setF({
                                ...f,
                                disponibilidad: tieneHueco(d, fr)
                                  ? f.disponibilidad.filter(
                                      (x) => !(x.dia === d && x.franja === fr),
                                    )
                                  : [...f.disponibilidad, { dia: d, franja: fr }],
                              })
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Bloque>

          <p className="text-sm text-muted-foreground">
            Al publicar, tu banda aparecerá en Explorar. Tu email no se publica: hablaréis por el
            chat de ¿tocamos?.
          </p>
          <Button type="submit" variant="primary" size="lg" className="justify-self-start">
            Publicar mi banda
          </Button>
        </form>
      </main>
    </div>
  );
}
