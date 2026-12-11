import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CalendarPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { solicitarReserva } from "@/lib/reservas.functions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CamposAlta, altaVacia, crearCuentaAlumno } from "@/components/AltaRapida";
import { nuevaReserva, useModoEjemplo } from "@/lib/espacio";

export function ReservarDialog({
  anfitrionId,
  nombre,
  precio,
  tipo,
}: {
  anfitrionId: string;
  nombre: string;
  precio: number | null;
  tipo: "clase" | "ensayo";
}) {
  const solicitar = useServerFn(solicitarReserva);
  const persona = useModoEjemplo();
  const [open, setOpen] = useState(false);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("18:00");
  const [horas, setHoras] = useState(1);
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [alta, setAlta] = useState(altaVacia);
  const qc = useQueryClient();
  const { data: session } = useQuery({
    queryKey: ["header-session"],
    queryFn: async () => (await supabase.auth.getSession()).data.session,
  });

  if (precio == null) return null;
  const titulo = tipo === "clase" ? "Pedir clase" : "Reservar ensayo";

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!fecha) {
      toast.error("Elige un día");
      return;
    }
    if (persona) {
      if (persona.rol === "local") {
        toast.info("Los ensayos se reservan desde una cuenta de músico.");
        return;
      }
      nuevaReserva(persona.id, {
        tipo,
        con: nombre,
        conId: anfitrionId,
        detalle: tipo === "ensayo" ? "Ensayo · Sala A" : "Clase",
        inicio: new Date(`${fecha}T${hora}`).toISOString(),
        horas,
        importe: Number(precio) * horas,
        ...(mensaje.trim() ? { mensaje: mensaje.trim() } : {}),
      });
      toast.success("Petición enviada (ejemplo). La verás en Mi espacio.");
      setOpen(false);
      return;
    }
    if (anfitrionId.startsWith("demo-")) {
      toast.info("Este es un local de ejemplo: con un local real, tu petición se enviaría ahora.");
      return;
    }
    setEnviando(true);
    if (!session) {
      const r = await crearCuentaAlumno(alta);
      if (r.estado !== "ok") {
        setEnviando(false);
        if (r.estado === "error") toast.error(r.mensaje);
        else
          toast.info(`Te hemos enviado un enlace a ${alta.email}. Confírmalo y vuelve a reservar.`);
        return;
      }
      await qc.invalidateQueries();
    }
    const res = await solicitar({
      data: {
        anfitrion: anfitrionId,
        inicio: new Date(`${fecha}T${hora}`).toISOString(),
        horas,
        mensaje,
      },
    });
    setEnviando(false);
    if ("error" in res) {
      toast.error(res.error);
      return;
    }
    toast.success(
      "Petición enviada. Cuando te la acepten, paga cuanto antes: el hueco es para quien paga primero.",
    );
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="primary" size="sm">
          <CalendarPlus className="h-4 w-4" /> {titulo}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {titulo} · {nombre}
          </DialogTitle>
          <DialogDescription>
            No pagas nada ahora. Solo cuando {tipo === "clase" ? "el profe" : "el local"} acepte la
            fecha.
          </DialogDescription>
        </DialogHeader>
        {
          <form onSubmit={enviar} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Label htmlFor="r-fecha">Día</Label>
                <Input
                  id="r-fecha"
                  type="date"
                  value={fecha}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setFecha(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="r-hora">Hora</Label>
                <Input
                  id="r-hora"
                  type="time"
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="r-horas">Horas</Label>
              <Input
                id="r-horas"
                type="number"
                min={0.5}
                max={8}
                step={0.5}
                value={horas}
                onChange={(e) => setHoras(Number(e.target.value))}
              />
            </div>
            <div>
              <Label htmlFor="r-msg">Mensaje (opcional)</Label>
              <Textarea
                id="r-msg"
                maxLength={500}
                placeholder="Cuéntale qué quieres trabajar o con quién vas"
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
              />
            </div>
            {!session && !persona && !anfitrionId.startsWith("demo-") && (
              <CamposAlta datos={alta} onChange={setAlta} prefijo="ensayo" />
            )}
            <div className="flex items-center justify-between">
              <span className="font-bold">
                Total: {(Number(precio) * horas).toLocaleString("es-ES")}€
              </span>
              <Button type="submit" variant="ink" disabled={enviando}>
                {enviando ? "Enviando…" : "Pedir reserva"}
              </Button>
            </div>
          </form>
        }
      </DialogContent>
    </Dialog>
  );
}
