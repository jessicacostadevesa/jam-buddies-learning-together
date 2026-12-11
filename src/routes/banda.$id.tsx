import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { MapPin, Users } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { CassetteStripes } from "@/components/Cassette";
import { Favorito } from "@/components/Favorito";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CamposAlta, altaVacia, crearCuentaAlumno } from "@/components/AltaRapida";
import { supabase } from "@/integrations/supabase/client";
import { useCuenta } from "@/lib/cuenta";
import {
  DIAS,
  FRANJAS,
  NIVELES,
  REPERTORIO,
  esDemo,
  pedirUnirse,
  useBandas,
  type Banda,
} from "@/lib/bandas";

export const Route = createFileRoute("/banda/$id")({
  head: () => ({
    meta: [
      { title: "Banda — ¿tocamos?" },
      { name: "description", content: "Una banda que busca músicos en ¿tocamos?." },
    ],
  }),
  component: BandaPage,
});

function BandaPage() {
  const { id } = Route.useParams();
  const { bandas } = useBandas();
  const b = bandas.find((x) => x.id === id);
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="page-width py-10 md:py-14">
        <Link
          to="/explorar"
          search={{ pista: "bandas", instrumento: "", donde: "" }}
          className="text-sm font-semibold underline"
        >
          ← Todas las bandas
        </Link>
        {!b ? (
          <div className="py-16 text-center">
            <h1 className="text-3xl">No encontramos esta banda</h1>
            <p className="mt-3 text-muted-foreground">
              Puede que se haya borrado o que se creara en otro navegador.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
            <Ficha b={b} />
            <aside className="lg:sticky lg:top-6 lg:self-start">
              <Unirse b={b} />
              <div className="mt-4 rounded-[24px] bg-muted p-6">
                <h2 className="text-2xl">Cómo funciona</h2>
                <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <li>
                    <strong className="text-foreground">1. Pides unirte</strong> diciendo qué tocas.
                  </li>
                  <li>
                    <strong className="text-foreground">2. La banda acepta o rechaza</strong> tu
                    petición. Lo ves en «Mis bandas».
                  </li>
                  <li>
                    <strong className="text-foreground">3. Si os aceptáis</strong>, se abre un chat
                    entre vosotros para hablar y quedar. Sin pagos.
                  </li>
                </ol>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

function Dato({ titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[18px] bg-card p-5 shadow-cassette">
      <dt className="text-xs font-bold uppercase text-muted-foreground">{titulo}</dt>
      <dd className="mt-1 text-lg leading-snug">{children}</dd>
    </div>
  );
}

function Ficha({ b }: { b: Banda }) {
  return (
    <div>
      <article className="overflow-hidden rounded-[24px] bg-card shadow-cassette">
        <div className="flex items-center justify-between bg-band px-6 py-3">
          <span className="text-xs font-bold uppercase">
            {b.escuela ? `Banda de alumnos · la dirige ${b.escuela}` : "Banda"}
          </span>
          <span className="rounded-full bg-background px-3 py-1 text-sm font-semibold">
            {b.estado === "completa" ? "Completa" : "Busca músicos"}
          </span>
        </div>
        <CassetteStripes />
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl md:text-4xl">{b.nombre}</h1>
            <Favorito tipo="banda" id={b.id} nombre={b.nombre} className="h-12 w-12" />
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {b.zona}, {b.ciudad}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" aria-hidden="true" />
              {b.miembros} {b.miembros === 1 ? "miembro" : "miembros"}
            </span>
          </p>
          <p className="cassette-quote mt-5 flex items-start text-lg font-medium leading-relaxed">
            {b.descripcion}
          </p>
        </div>
      </article>

      {b.estado === "abierta" && b.buscan.length > 0 && (
        <section className="mt-8 rounded-[24px] bg-band-tint p-6">
          <h2 className="text-2xl md:text-3xl">Qué buscan</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {b.buscan.map((x) => (
              <li
                key={x.instrumento}
                className="rounded-full bg-background px-4 py-2 font-semibold"
              >
                {x.instrumento} · {NIVELES[x.nivel].toLowerCase()}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-2xl md:text-3xl">Cómo es la banda</h2>
        <dl className="mt-5 grid gap-3 md:grid-cols-2">
          <Dato n={1} titulo="Música">
            {b.estilos.join(", ")} · {REPERTORIO[b.repertorio]}
            {b.referentes.length > 0 && (
              <span className="block">Referentes: {b.referentes.join(", ")}</span>
            )}
          </Dato>
          <Dato n={2} titulo="Nivel">
            {NIVELES[b.nivel]}
          </Dato>
          <Dato n={3} titulo="Quiénes son">
            {b.cubiertos.length ? `Ya tienen: ${b.cubiertos.join(", ")}.` : "Acaban de empezar."}{" "}
            Edad: {b.edad.toLowerCase()}.
          </Dato>
          <Dato n={4} titulo="Qué quieren">
            {b.objetivos.join(", ")}
          </Dato>
          <Dato n={5} titulo="Cuándo ensayan">
            {b.disponibilidad.map((d) => `${DIAS[d.dia]} por la ${FRANJAS[d.franja]}`).join(", ")}
            <span className="block">
              {b.local ? "Tienen local de ensayo." : "Aún no tienen local de ensayo."}
            </span>
          </Dato>
        </dl>
      </section>
    </div>
  );
}

function Unirse({ b }: { b: Banda }) {
  const { data: cuenta, isPending } = useCuenta();
  const { peticiones } = useBandas();
  const qc = useQueryClient();
  const [instrumento, setInstrumento] = useState(b.buscan[0]?.instrumento ?? "Otro");
  const [mensaje, setMensaje] = useState("");
  const [alta, setAlta] = useState(altaVacia);
  const [busy, setBusy] = useState(false);
  const [confirmar, setConfirmar] = useState(false);

  const mia = cuenta && peticiones.find((p) => p.bandaId === b.id && p.solicitanteId === cuenta.id);
  const caja = "rounded-[24px] border border-border bg-paper p-6";

  if (b.estado === "completa")
    return (
      <div className={caja}>
        <h2 className="text-2xl">Banda completa</h2>
        <p className="mt-3 text-muted-foreground">Ahora mismo no buscan a nadie.</p>
      </div>
    );
  if (isPending) return <div className={caja}>Comprobando tu cuenta…</div>;
  if (cuenta && cuenta.id === b.creadorId)
    return (
      <div className={caja}>
        <h2 className="text-2xl">Es tu banda</h2>
        <p className="mt-3 text-muted-foreground">
          Las peticiones para unirse te llegan a «Mis bandas».
        </p>
        <Button asChild variant="primary" className="mt-5 w-full">
          <Link to="/mis-bandas">Ver peticiones</Link>
        </Button>
      </div>
    );
  if (mia)
    return (
      <div className={caja}>
        <h2 className="text-2xl">
          {mia.estado === "pendiente"
            ? "Petición enviada ♪"
            : mia.estado === "aceptada"
              ? "¡Te han aceptado!"
              : "No ha podido ser"}
        </h2>
        <p className="mt-3 text-muted-foreground">
          {mia.estado === "pendiente"
            ? "La banda todavía no ha respondido."
            : mia.estado === "aceptada"
              ? "Ya tienes un chat abierto con la banda en tus mensajes para quedar."
              : "La banda ha rechazado tu petición."}
        </p>
        {mia.estado === "aceptada" && (
          <Button asChild variant="primary" className="mt-5 w-full">
            <Link to="/mi-espacio" search={{ seccion: "mensajes" }}>
              Abrir el chat
            </Link>
          </Button>
        )}
        <Button asChild variant="secondary" className="mt-3 w-full">
          <Link to="/mis-bandas">Mis bandas</Link>
        </Button>
      </div>
    );
  if (cuenta && cuenta.roles.includes("local") && !cuenta.roles.includes("alumno"))
    return (
      <div className={caja}>
        <h2 className="text-2xl">Solo para músicos</h2>
        <p className="mt-3 text-muted-foreground">
          Para unirte a una banda necesitas una cuenta de alumno, profe o escuela.
        </p>
      </div>
    );

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      let quien = cuenta ? { id: cuenta.id, nombre: cuenta.nombre, email: cuenta.email } : null;
      if (!quien) {
        const r = await crearCuentaAlumno(alta);
        if (r.estado === "error") return void toast.error(r.mensaje);
        if (r.estado === "confirmar") return void setConfirmar(true);
        const { data } = await supabase.auth.getUser();
        if (!data.user) return void toast.error("No se pudo crear la cuenta");
        quien = { id: data.user.id, nombre: alta.nombre.trim(), email: alta.email.trim() };
        await qc.invalidateQueries();
      }
      pedirUnirse({
        bandaId: b.id,
        bandaNombre: b.nombre,
        solicitanteId: quien.id,
        solicitanteNombre: quien.nombre,
        solicitanteEmail: quien.email,
        instrumento,
        mensaje: mensaje.trim(),
      });
      toast.success("Petición enviada a la banda");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo enviar");
    } finally {
      setBusy(false);
    }
  }

  if (confirmar)
    return (
      <div className={caja}>
        <h2 className="text-2xl">Confirma tu email</h2>
        <p className="mt-3">
          Te hemos enviado un enlace a {alta.email}. Ábrelo y vuelve aquí para enviar tu petición.
        </p>
      </div>
    );

  return (
    <form onSubmit={enviar} className={`${caja} space-y-5`}>
      <h2 className="text-2xl">Quiero unirme</h2>
      <div>
        <Label htmlFor="b-instrumento">¿Qué tocarías?</Label>
        <select
          id="b-instrumento"
          value={instrumento}
          onChange={(e) => setInstrumento(e.target.value)}
          className="mt-2 w-full px-3"
        >
          {b.buscan.map((x) => (
            <option key={x.instrumento} value={x.instrumento}>
              {x.instrumento}
            </option>
          ))}
          <option value="Otro">Otro instrumento</option>
        </select>
      </div>
      <div>
        <Label htmlFor="b-mensaje">Preséntate (opcional)</Label>
        <Textarea
          id="b-mensaje"
          maxLength={500}
          placeholder="Cuánto tiempo llevas tocando, qué grupos te gustan…"
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          className="mt-2"
        />
      </div>
      {!cuenta && (
        <CamposAlta
          datos={alta}
          onChange={setAlta}
          prefijo="banda"
          texto="Creamos tu perfil de alumno al enviarla, para que puedas ver la respuesta de la banda."
        />
      )}
      <p className="text-xs text-muted-foreground">
        Si la banda te acepta, se abrirá un chat con ella en tus mensajes. No compartimos tu email.
        {esDemo(b.id) && " Banda de ejemplo: podrás simular su respuesta en «Mis bandas»."}
      </p>
      <Button type="submit" variant="primary" className="w-full" disabled={busy}>
        {busy ? "Enviando…" : "Pedir unirme"}
      </Button>
    </form>
  );
}
