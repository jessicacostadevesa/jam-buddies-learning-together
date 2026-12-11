import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { solicitarReserva } from "@/lib/reservas.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { precioHora } from "@/lib/directory";
import { CamposAlta, altaVacia, crearCuentaAlumno } from "@/components/AltaRapida";
import { nuevaReserva, useModoEjemplo } from "@/lib/espacio";
import { encajaEnHorario, proximosHuecos, useHorario } from "@/lib/horarios";

export function PedirClaseForm({
  id,
  nombre,
  precio,
  escuela,
}: {
  id: string;
  nombre: string;
  precio: number | null;
  escuela: boolean;
}) {
  const persona = useModoEjemplo();
  const horario = useHorario(id);
  const huecos = proximosHuecos(horario, 14, 6);
  const pedir = useServerFn(solicitarReserva);
  const { data: account, isPending } = useQuery({
    queryKey: ["booking-account"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return null;
      const roles = await supabase.from("user_roles").select("role").eq("user_id", data.user.id);
      return { alumno: (roles.data ?? []).some((r) => r.role === "alumno") };
    },
  });
  const [fecha, setFecha] = useState(""),
    [hora, setHora] = useState(""),
    [horas, setHoras] = useState(1),
    [mensaje, setMensaje] = useState("");
  const [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [confirmar, setConfirmar] = useState(false),
    [alta, setAlta] = useState(altaVacia);
  const qc = useQueryClient();
  const demo = id.startsWith("demo-");
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (persona) {
      nuevaReserva(persona.id, {
        tipo: "clase",
        con: nombre,
        conId: id,
        detalle: escuela ? "Clase en la escuela" : "Clase particular",
        inicio: new Date(`${fecha}T${hora}`).toISOString(),
        horas,
        importe: Number(precio) * horas,
        ...(mensaje.trim() ? { mensaje: mensaje.trim() } : {}),
      });
      setSent(true);
      return;
    }
    if (demo) {
      toast.info("Este es un perfil de ejemplo: con un profe real, tu petición se enviaría ahora.");
      return;
    }
    setBusy(true);
    try {
      if (!account) {
        const r = await crearCuentaAlumno(alta);
        if (r.estado === "error") {
          toast.error(r.mensaje);
          return;
        }
        if (r.estado === "confirmar") {
          setConfirmar(true);
          return;
        }
        await qc.invalidateQueries();
      }
      const r = await pedir({
        data: { anfitrion: id, inicio: new Date(`${fecha}T${hora}`).toISOString(), horas, mensaje },
      });
      if ("error" in r) {
        toast.error(r.error);
        return;
      }
      setSent(true);
    } catch {
      toast.error("No se pudo enviar. Vuelve a intentarlo.");
    } finally {
      setBusy(false);
    }
  }
  if (confirmar)
    return (
      <div role="status" className="rounded-[24px] bg-teacher-tint p-8">
        <h2 className="text-2xl">Confirma tu email</h2>
        <p className="mt-4">
          Te hemos enviado un enlace a {alta.email}. Ábrelo y vuelve a esta página para enviar tu
          petición.
        </p>
      </div>
    );
  if (sent)
    return (
      <div role="status" className="rounded-[24px] bg-venue-tint p-8">
        <h2 className="text-2xl">¡petición enviada! ♪</h2>
        <p className="mt-4">Te avisaremos cuando acepte. No pagas nada hasta entonces.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Cuando la acepte, paga cuanto antes: el hueco es para quien paga primero.
        </p>
        <Button asChild variant="secondary" className="mt-6">
          {persona ? (
            <Link to="/mi-espacio" search={{ seccion: "reservas" }}>
              Ver en Mi espacio
            </Link>
          ) : (
            <Link to="/reservas">Mis reservas</Link>
          )}
        </Button>
      </div>
    );
  return (
    <div className="rounded-[24px] border border-border bg-paper p-6">
      <p className="font-display text-3xl">{precioHora(precio)}</p>
      <h2 className="mt-5 text-2xl">{escuela ? "Aprende en esta escuela" : "Tu próxima clase"}</h2>
      {precio == null ? (
        <p className="mt-4 text-muted-foreground">
          Todavía no hay una tarifa para pedir una clase por aquí.
        </p>
      ) : persona && persona.rol !== "alumno" ? (
        <p className="mt-5 text-muted-foreground">
          Las clases se piden desde una cuenta de alumno. Prueba el perfil de ejemplo de alumno.
        </p>
      ) : !persona && isPending ? (
        <p className="mt-4">Comprobando tu cuenta…</p>
      ) : !persona && account && !account.alumno ? (
        <p className="mt-5 text-muted-foreground">
          Las clases se piden desde una cuenta de alumno.
        </p>
      ) : (
        <form onSubmit={send} className="mt-6 space-y-5">
          {huecos.length > 0 && (
            <fieldset>
              <legend className="text-sm font-semibold">Sus próximos huecos</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {huecos.map((x) => {
                  const activo = x.fecha === fecha && x.hora === hora;
                  return (
                    <button
                      key={x.fecha + x.hora + (x.fija?.id ?? "")}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => {
                        setFecha(x.fecha);
                        setHora(x.hora);
                        if (x.fija) setHoras(x.fija.duracion);
                      }}
                      className={`rounded-full border-2 px-3 py-1 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activo ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}
                    >
                      {x.texto}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">O elige tú el día y la hora:</p>
            </fieldset>
          )}
          <div>
            <Label htmlFor="class-day">Qué día te viene bien</Label>
            <Input
              id="class-day"
              type="date"
              required
              value={fecha}
              min={new Date().toLocaleDateString("en-CA")}
              onChange={(e) => setFecha(e.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="class-time">A qué hora</Label>
            <Input
              id="class-time"
              type="time"
              required
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              className="mt-2"
            />
          </div>
          {fecha && hora && !encajaEnHorario(horario, fecha, hora) && (
            <p role="note" className="rounded-[14px] bg-band-tint px-3 py-2 text-sm">
              Esa hora está fuera de su horario habitual. Puedes pedirla igual, pero quizá no le
              encaje.
            </p>
          )}
          <div>
            <Label htmlFor="class-duration">Duración (horas)</Label>
            <Input
              id="class-duration"
              type="number"
              min={0.5}
              max={8}
              step={0.5}
              required
              value={horas}
              onChange={(e) => setHoras(Number(e.target.value))}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="class-message">Mensaje (opcional)</Label>
            <Textarea
              id="class-message"
              maxLength={500}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              className="mt-2"
            />
          </div>
          {!account && !demo && !persona && (
            <CamposAlta datos={alta} onChange={setAlta} prefijo="clase" />
          )}
          <p className="text-sm text-muted-foreground">
            {persona
              ? "Modo ejemplo: la petición aparecerá en tu espacio, en «Mis reservas»."
              : demo
                ? "Perfil de ejemplo: puedes probar el formulario, pero la petición no se envía."
                : "El profe confirmará si le encaja esta fecha. No pagas nada hasta que acepte."}
          </p>
          <p className="font-semibold">
            Total: {(Number(precio) * horas).toLocaleString("es-ES")}€
          </p>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={busy || !fecha || !hora}
          >
            {busy
              ? "Enviando…"
              : `Pedir clase${fecha && hora ? ` · ${new Date(`${fecha}T12:00`).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}, ${hora}` : ""}`}
          </Button>
        </form>
      )}
    </div>
  );
}
