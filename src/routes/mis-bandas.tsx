import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { NecesitasEntrar } from "@/components/ModoEjemplo";
import { Button } from "@/components/ui/button";
import { puedeCrearBanda, useCuenta } from "@/lib/cuenta";
import {
  borrarBanda,
  cambiarEstadoBanda,
  cancelarPeticion,
  esDemo,
  responderPeticion,
  useBandas,
  type PeticionBanda,
} from "@/lib/bandas";

export const Route = createFileRoute("/mis-bandas")({
  head: () => ({ meta: [{ title: "Mis bandas — ¿tocamos?" }] }),
  component: MisBandas,
});

const ESTADO: Record<PeticionBanda["estado"], { texto: string; clase: string }> = {
  pendiente: { texto: "Esperando respuesta", clase: "bg-muted" },
  aceptada: { texto: "Aceptada", clase: "bg-venue-tint" },
  rechazada: { texto: "Rechazada", clase: "bg-coral/20" },
};

function Contacto() {
  return (
    <Link
      to="/mi-espacio"
      search={{ seccion: "mensajes" }}
      className="mt-3 inline-flex items-center gap-2 rounded-full bg-venue-tint px-4 py-2 text-sm font-semibold"
    >
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      Abrir el chat
    </Link>
  );
}

function MisBandas() {
  const { data: cuenta, isPending } = useCuenta();
  const { bandas, peticiones } = useBandas();
  if (!cuenta)
    return isPending ? (
      <div>
        <SiteHeader />
        <main className="page-width py-14">Cargando…</main>
      </div>
    ) : (
      <NecesitasEntrar
        titulo="Mis bandas"
        texto="Entra para crear tu banda, pedir unirte a otras y ver quién te ha respondido."
      />
    );
  const mias = bandas.filter((b) => b.creadorId === cuenta.id);
  const enviadas = peticiones.filter((p) => p.solicitanteId === cuenta.id);

  return (
    <div>
      <SiteHeader />
      <main className="page-width py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl">Mis bandas</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              Tus bandas, las peticiones que te llegan y las que has enviado. Cuando una petición se
              acepta, se abre un chat entre vosotros en «Mensajes».
            </p>
          </div>
          {puedeCrearBanda(cuenta) && (
            <Button asChild variant="primary">
              <Link to="/crear-banda">Crear una banda</Link>
            </Button>
          )}
        </div>

        <section className="mt-10">
          <h2 className="text-2xl">Tus bandas</h2>
          {mias.length === 0 ? (
            <p className="mt-3 text-muted-foreground">
              Todavía no has creado ninguna banda.{" "}
              <Link
                to="/explorar"
                search={{ pista: "bandas", instrumento: "", donde: "" }}
                className="font-semibold underline"
              >
                Mira las bandas que buscan músicos
              </Link>
              .
            </p>
          ) : (
            <div className="mt-4 grid gap-6">
              {mias.map((b) => {
                const recibidas = peticiones.filter((p) => p.bandaId === b.id);
                return (
                  <article key={b.id} className="rounded-[24px] bg-card p-6 shadow-cassette">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <Link
                          to="/banda/$id"
                          params={{ id: b.id }}
                          className="font-display text-2xl underline-offset-4 hover:underline"
                        >
                          {b.nombre}
                        </Link>
                        <p className="text-sm text-muted-foreground">
                          {b.estado === "abierta" ? "Busca músicos" : "Completa"} ·{" "}
                          {recibidas.filter((p) => p.estado === "pendiente").length} peticiones
                          pendientes
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            cambiarEstadoBanda(
                              b.id,
                              b.estado === "abierta" ? "completa" : "abierta",
                            )
                          }
                        >
                          {b.estado === "abierta" ? "Marcar como completa" : "Volver a buscar"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (window.confirm(`¿Borrar ${b.nombre}? No se puede deshacer.`)) {
                              borrarBanda(b.id);
                              toast.success("Banda borrada");
                            }
                          }}
                        >
                          Borrar
                        </Button>
                      </div>
                    </div>
                    {recibidas.length === 0 ? (
                      <p className="mt-4 text-sm text-muted-foreground">
                        Aún no te ha llegado ninguna petición.
                      </p>
                    ) : (
                      <ul className="mt-4 divide-y divide-dotted">
                        {recibidas.map((p) => (
                          <li key={p.id} className="py-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p>
                                <strong>{p.solicitanteNombre}</strong> quiere tocar{" "}
                                <strong>{p.instrumento.toLowerCase()}</strong>
                              </p>
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${ESTADO[p.estado].clase}`}
                              >
                                {ESTADO[p.estado].texto}
                              </span>
                            </div>
                            {p.mensaje && (
                              <p className="mt-2 text-sm text-muted-foreground">«{p.mensaje}»</p>
                            )}
                            {p.estado === "pendiente" && (
                              <div className="mt-3 flex gap-2">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() => {
                                    responderPeticion(p.id, "aceptada");
                                    toast.success("Aceptada: ya podéis escribiros");
                                  }}
                                >
                                  Aceptar
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => responderPeticion(p.id, "rechazada")}
                                >
                                  Rechazar
                                </Button>
                              </div>
                            )}
                            {p.estado === "aceptada" && <Contacto />}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-2xl">Peticiones que has enviado</h2>
          {enviadas.length === 0 ? (
            <p className="mt-3 text-muted-foreground">No has pedido unirte a ninguna banda.</p>
          ) : (
            <ul className="mt-4 grid gap-4">
              {enviadas.map((p) => (
                <li key={p.id} className="rounded-[24px] bg-card p-6 shadow-cassette">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p>
                      <Link
                        to="/banda/$id"
                        params={{ id: p.bandaId }}
                        className="font-semibold underline"
                      >
                        {p.bandaNombre}
                      </Link>{" "}
                      · tocarías {p.instrumento.toLowerCase()}
                    </p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${ESTADO[p.estado].clase}`}
                    >
                      {ESTADO[p.estado].texto}
                    </span>
                  </div>
                  {p.estado === "aceptada" && <Contacto />}
                  {p.estado === "pendiente" && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {esDemo(p.bandaId) && (
                        <>
                          <span className="text-xs text-muted-foreground">
                            Banda de ejemplo · simula su respuesta:
                          </span>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => responderPeticion(p.id, "aceptada")}
                          >
                            Acepta
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => responderPeticion(p.id, "rechazada")}
                          >
                            Rechaza
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => cancelarPeticion(p.id)}>
                        Retirar petición
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
