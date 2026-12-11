import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarCheck,
  Euro,
  Eye,
  Heart,
  Inbox,
  MessageCircle,
  Send,
  Star,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { BandaCard } from "@/components/BandaCard";
import { Favorito, type TipoFavorito } from "@/components/Favorito";
import { NecesitasEntrar } from "@/components/ModoEjemplo";
import { EditorMultimedia } from "@/components/Multimedia";
import { EditorHorario } from "@/components/Horario";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCuenta, type Cuenta } from "@/lib/cuenta";
import { localesQuery, profesQuery } from "@/lib/directory";
import { useBandas } from "@/lib/bandas";
import {
  ESTADOS,
  PANEL,
  escribir,
  euros,
  fechaCorta,
  marcarLeida,
  AVISO_PAGO,
  guardarAvisosEmail,
  useAvisosEmail,
  type AvisosEmail as AvisosEmailT,
  nombreCorto,
  reiniciarEspacio,
  responderReserva,
  salirEjemplo,
  useEspacio,
  type Conversacion,
  type Espacio,
  type Reserva,
  type RolEjemplo,
} from "@/lib/espacio";
import { cn } from "@/lib/utils";

type Seccion =
  | "resumen"
  | "reservas"
  | "mensajes"
  | "favoritos"
  | "bandas"
  | "alumnos"
  | "grupos"
  | "agenda"
  | "multimedia"
  | "horario";

export const Route = createFileRoute("/mi-espacio")({
  validateSearch: (s: Record<string, unknown>): { seccion?: Seccion } =>
    typeof s["seccion"] === "string" ? { seccion: s["seccion"] as Seccion } : {},
  head: () => ({ meta: [{ title: "Mi espacio — ¿tocamos?" }] }),
  component: MiEspacio,
});

/** Tipo de panel según la cuenta. Las cuentas reales de profe usan el panel de profe. */
function rolDe(c: Cuenta): RolEjemplo {
  if (c.ejemplo) return c.ejemplo;
  if (c.roles.includes("local")) return "local";
  if (c.roles.includes("profesor")) return "profe";
  return "alumno";
}

const MENU: Record<RolEjemplo, { id: Seccion; texto: string }[]> = {
  alumno: [
    { id: "resumen", texto: "Resumen" },
    { id: "reservas", texto: "Mis reservas" },
    { id: "mensajes", texto: "Mensajes" },
    { id: "favoritos", texto: "Favoritos" },
    { id: "bandas", texto: "Mis bandas" },
  ],
  profe: [
    { id: "resumen", texto: "Resumen" },
    { id: "reservas", texto: "Solicitudes y clases" },
    { id: "alumnos", texto: "Mis alumnos" },
    { id: "horario", texto: "Horarios" },
    { id: "multimedia", texto: "Fotos y vídeos" },
    { id: "mensajes", texto: "Mensajes" },
    { id: "favoritos", texto: "Favoritos" },
    { id: "bandas", texto: "Bandas" },
  ],
  escuela: [
    { id: "resumen", texto: "Resumen" },
    { id: "reservas", texto: "Solicitudes" },
    { id: "grupos", texto: "Grupos y equipo" },
    { id: "horario", texto: "Horarios" },
    { id: "multimedia", texto: "Fotos y vídeos" },
    { id: "bandas", texto: "Bandas de alumnos" },
    { id: "mensajes", texto: "Mensajes" },
    { id: "favoritos", texto: "Favoritos" },
  ],
  local: [
    { id: "resumen", texto: "Resumen" },
    { id: "reservas", texto: "Solicitudes" },
    { id: "agenda", texto: "Agenda de salas" },
    { id: "multimedia", texto: "Fotos y vídeos" },
    { id: "mensajes", texto: "Mensajes" },
    { id: "favoritos", texto: "Favoritos" },
  ],
};

function MiEspacio() {
  const { data: cuenta, isPending } = useCuenta();
  const { seccion = "resumen" } = Route.useSearch();
  const espacio = useEspacio(cuenta?.id);

  if (!cuenta)
    return isPending ? (
      <div>
        <SiteHeader />
        <main className="page-width py-14">Cargando…</main>
      </div>
    ) : (
      <NecesitasEntrar
        titulo="Tu espacio"
        texto="Aquí verás tus reservas, tus mensajes, tus favoritos y tus bandas cuando entres."
      />
    );

  const rol = rolDe(cuenta);
  const menu = MENU[rol];
  const activa = menu.some((m) => m.id === seccion) ? seccion : "resumen";
  const sinLeer = espacio.conversaciones.filter((c) => !c.leida).length;
  const pendientes = espacio.reservas.filter((r) => r.estado === "pendiente_aceptacion").length;
  const nombre = cuenta.nombre.replace(" (demo)", "");

  return (
    <div>
      <SiteHeader />
      {cuenta.ejemplo && (
        <div className="border-b border-dotted bg-band-tint">
          <div className="page-width flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <p>
              <strong>Modo ejemplo.</strong> Estás viendo el espacio de {nombre}. Lo que hagas aquí
              se guarda solo en este navegador.
            </p>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  reiniciarEspacio(cuenta.id);
                  toast.success("Ejemplo restablecido");
                }}
              >
                Restablecer datos
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link to="/auth" onClick={() => salirEjemplo()}>
                  Cambiar de perfil
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
      <main className="page-width py-10 md:py-14">
        <p className="handwritten">tu espacio</p>
        <h1 className="mt-2 text-4xl md:text-5xl">Hola, {nombreCorto(cuenta.nombre, rol)}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          {rol === "alumno"
            ? "Tus clases, tus ensayos, las bandas en las que estás y la gente con la que hablas."
            : rol === "local"
              ? "Las reservas de tus salas, tu agenda y los mensajes de las bandas."
              : "Tus solicitudes, tus alumnos, tus mensajes y cómo va tu ficha."}
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
          <nav aria-label="Secciones de tu espacio" className="lg:sticky lg:top-6 lg:self-start">
            <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
              {menu.map((m) => {
                const badge =
                  m.id === "mensajes"
                    ? sinLeer
                    : m.id === "reservas" && rol !== "alumno"
                      ? pendientes
                      : 0;
                return (
                  <li key={m.id}>
                    <Link
                      to="/mi-espacio"
                      search={{ seccion: m.id }}
                      aria-current={activa === m.id ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between gap-3 whitespace-nowrap rounded-full px-4 py-2.5 text-[15px] font-semibold transition-colors hover:bg-muted",
                        activa === m.id && "bg-foreground text-background hover:bg-foreground",
                      )}
                    >
                      {m.texto}
                      {badge > 0 && (
                        <span className="rounded-full bg-coral px-2 text-xs text-white">
                          {badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
              {(rol === "profe" || rol === "escuela") && (
                <li>
                  <Link
                    to={cuenta.ejemplo ? "/profe/$id" : "/perfil"}
                    params={{ id: cuenta.id }}
                    className="flex whitespace-nowrap rounded-full px-4 py-2.5 text-[15px] font-semibold underline decoration-wavy decoration-coral underline-offset-4 hover:bg-muted"
                  >
                    {cuenta.ejemplo ? "Ver mi ficha pública" : "Editar mi ficha"}
                  </Link>
                </li>
              )}
              {rol === "alumno" && !cuenta.ejemplo && (
                <li>
                  <Link
                    to="/perfil"
                    className="flex whitespace-nowrap rounded-full px-4 py-2.5 text-[15px] font-semibold underline decoration-wavy decoration-coral underline-offset-4 hover:bg-muted"
                  >
                    Editar mi perfil
                  </Link>
                </li>
              )}
            </ul>
          </nav>

          <section aria-label={menu.find((m) => m.id === activa)?.texto}>
            {activa === "resumen" && <Resumen rol={rol} cuenta={cuenta} espacio={espacio} />}
            {activa === "reservas" && <Reservas rol={rol} cuenta={cuenta} espacio={espacio} />}
            {activa === "mensajes" && <Mensajes cuenta={cuenta} espacio={espacio} />}
            {activa === "favoritos" && <Favoritos espacio={espacio} />}
            {activa === "bandas" && <Bandas cuenta={cuenta} />}
            {activa === "alumnos" && <Alumnos />}
            {activa === "grupos" && <Grupos />}
            {activa === "agenda" && <Agenda espacio={espacio} />}
            {activa === "horario" && (
              <div>
                <Titulo>Horarios</Titulo>
                <EditorHorario
                  ownerId={cuenta.id}
                  esEscuela={rol === "escuela"}
                  ejemplo={!!cuenta.ejemplo}
                />
              </div>
            )}
            {activa === "multimedia" && (
              <div>
                <Titulo>Fotos y vídeos</Titulo>
                <EditorMultimedia ownerId={cuenta.id} esLocal={rol === "local"} />
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

// ---------- Piezas comunes ----------

function Titulo({ children, accion }: { children: React.ReactNode; accion?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <h2 className="text-3xl md:text-4xl">{children}</h2>
      {accion}
    </div>
  );
}

function Dato({
  icono: Icono,
  valor,
  texto,
  tono = "bg-muted",
}: {
  icono: typeof Inbox;
  valor: React.ReactNode;
  texto: string;
  tono?: string;
}) {
  return (
    <div className="rounded-[20px] bg-card p-5 shadow-cassette">
      <span className={cn("flex h-10 w-10 items-center justify-center rounded-full", tono)}>
        <Icono className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="mt-3 font-display text-3xl">{valor}</p>
      <p className="mt-1 text-sm text-muted-foreground">{texto}</p>
    </div>
  );
}

function Caja({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[24px] bg-card p-6 shadow-cassette">
      <h3 className="text-2xl">{titulo}</h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Vacio({ children }: { children: React.ReactNode }) {
  return <p className="rounded-[20px] bg-muted p-6 text-muted-foreground">{children}</p>;
}

const futuras = (rs: Reserva[]) =>
  rs
    .filter((r) => new Date(r.inicio) > new Date() && r.estado !== "rechazada")
    .sort((a, b) => a.inicio.localeCompare(b.inicio));

// ---------- Resumen ----------

function Resumen({ rol, cuenta, espacio }: { rol: RolEjemplo; cuenta: Cuenta; espacio: Espacio }) {
  const proximas = futuras(espacio.reservas);
  const sinLeer = espacio.conversaciones.filter((c) => !c.leida).length;
  const pendientes = espacio.reservas.filter((r) => r.estado === "pendiente_aceptacion");
  const porPagar = espacio.reservas.filter((r) => r.estado === "pendiente_pago");
  const ingresos = espacio.reservas
    .filter((r) => r.estado === "confirmada")
    .reduce((s, r) => s + r.importe, 0);
  const { bandas } = useBandas();

  if (rol === "alumno") {
    const instrumento = cuenta.ejemplo ? "Batería" : "";
    const encajan = bandas
      .filter(
        (b) =>
          b.estado === "abierta" &&
          b.creadorId !== cuenta.id &&
          (!instrumento || b.buscan.some((x) => x.instrumento === instrumento)),
      )
      .slice(0, 2);
    return (
      <div className="space-y-8">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Dato
            icono={CalendarCheck}
            valor={proximas.length}
            texto="Clases y ensayos próximos"
            tono="bg-teacher-tint"
          />
          <Dato
            icono={Euro}
            valor={porPagar.length}
            texto="Aceptadas, falta pagar"
            tono="bg-school-tint"
          />
          <Dato
            icono={MessageCircle}
            valor={sinLeer}
            texto="Mensajes sin leer"
            tono="bg-band-tint"
          />
          <Dato
            icono={Heart}
            valor={espacio.favoritos.length}
            texto="Favoritos guardados"
            tono="bg-coral/15"
          />
        </div>
        {!cuenta.ejemplo && (
          <Caja titulo="Tus reservas">
            <p className="text-muted-foreground">
              Tus clases y ensayos reales están en «Mis reservas».
            </p>
            <Button asChild variant="secondary" className="mt-4">
              <Link to="/reservas">Ver mis reservas</Link>
            </Button>
          </Caja>
        )}
        <div className="grid gap-6 xl:grid-cols-2">
          <Caja titulo="Lo próximo">
            {proximas.length === 0 ? (
              <Vacio>No tienes nada en la agenda. ¿Pides tu primera clase?</Vacio>
            ) : (
              <ul className="divide-y divide-dotted">
                {proximas.slice(0, 3).map((r) => (
                  <FilaReserva key={r.id} r={r} />
                ))}
              </ul>
            )}
          </Caja>
          <Caja titulo="Por hacer">
            <ul className="space-y-3">
              {porPagar.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Pagar la clase con <strong>{r.con}</strong>
                    <span className="block text-sm text-muted-foreground">
                      Sin pagar, el hueco puede quedárselo otra persona.
                    </span>
                  </span>
                  <Link
                    to="/mi-espacio"
                    search={{ seccion: "reservas" }}
                    className="text-sm font-semibold underline"
                  >
                    Pagar {euros(r.importe)}
                  </Link>
                </li>
              ))}
              {sinLeer > 0 && (
                <li className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Tienes <strong>{sinLeer}</strong>{" "}
                    {sinLeer === 1 ? "mensaje nuevo" : "mensajes nuevos"}
                  </span>
                  <Link
                    to="/mi-espacio"
                    search={{ seccion: "mensajes" }}
                    className="text-sm font-semibold underline"
                  >
                    Leer
                  </Link>
                </li>
              )}
              {porPagar.length === 0 && sinLeer === 0 && (
                <li className="text-muted-foreground">Todo al día ♪</li>
              )}
            </ul>
          </Caja>
        </div>
        {encajan.length > 0 && (
          <div>
            <h3 className="text-2xl">Bandas que buscan lo que tocas</h3>
            <div className="mt-4 grid gap-6 xl:grid-cols-2">
              {encajan.map((b) => (
                <BandaCard key={b.id} b={b} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const panel = rol === "local" ? PANEL.local : rol === "escuela" ? PANEL.escuela : PANEL.profe;
  const demo = !!cuenta.ejemplo;
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Dato
          icono={Inbox}
          valor={pendientes.length}
          texto="Solicitudes por responder"
          tono="bg-coral/15"
        />
        <Dato
          icono={CalendarCheck}
          valor={proximas.filter((r) => r.estado === "confirmada").length}
          texto={rol === "local" ? "Ensayos confirmados" : "Clases confirmadas"}
          tono="bg-teacher-tint"
        />
        <Dato
          icono={Euro}
          valor={euros(ingresos)}
          texto="Ingresos confirmados"
          tono="bg-venue-tint"
        />
        <Dato
          icono={Eye}
          valor={demo ? panel.visitas : "—"}
          texto="Visitas a tu ficha (7 días)"
          tono="bg-school-tint"
        />
      </div>
      {!demo && (
        <Caja titulo="Tus solicitudes reales">
          <p className="text-muted-foreground">
            Las peticiones de tus alumnos o bandas están en «Solicitudes».
          </p>
          <Button asChild variant="secondary" className="mt-4">
            <Link to="/reservas">Ver solicitudes</Link>
          </Button>
        </Caja>
      )}
      <div className="grid gap-6 xl:grid-cols-2">
        <Caja titulo="Por responder">
          {pendientes.length === 0 ? (
            <Vacio>No tienes solicitudes pendientes.</Vacio>
          ) : (
            <ul className="divide-y divide-dotted">
              {pendientes.map((r) => (
                <FilaReserva
                  key={r.id}
                  r={r}
                  acciones={<AccionesAnfitrion id={cuenta.id} r={r} />}
                />
              ))}
            </ul>
          )}
        </Caja>
        <Caja titulo="Esta semana">
          {proximas.filter((r) => r.estado !== "pendiente_aceptacion").length === 0 ? (
            <Vacio>Nada confirmado todavía.</Vacio>
          ) : (
            <ul className="divide-y divide-dotted">
              {proximas
                .filter((r) => r.estado !== "pendiente_aceptacion")
                .slice(0, 4)
                .map((r) => (
                  <FilaReserva key={r.id} r={r} />
                ))}
            </ul>
          )}
        </Caja>
      </div>
      {demo && (
        <div className="grid gap-6 xl:grid-cols-2">
          <Caja titulo="Tu ficha">
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-5 w-5 text-venue" aria-hidden="true" />
                {rol === "local" ? "Datos del local revisados" : "Verificada por el equipo"}
              </li>
              <li className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-coral" aria-hidden="true" />
                {panel.guardados} personas te han guardado en favoritos
              </li>
              <li className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" aria-hidden="true" />
                {panel.valoracion} de valoración media
              </li>
            </ul>
            <p className="mt-5 text-sm font-semibold">Para conseguir más peticiones:</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li>
                ·{" "}
                <Link to="/mi-espacio" search={{ seccion: "multimedia" }} className="underline">
                  Añade un vídeo de presentación
                </Link>{" "}
                y fotos de tus clases.
              </li>
              <li>· Conecta tu Spotify para que vean qué música te gusta.</li>
              <li>· Responde las solicitudes en menos de 24 horas.</li>
            </ul>
          </Caja>
          <Caja titulo="Lo que dicen de ti">
            <ul className="space-y-4">
              {panel.resenas.map((r) => (
                <li key={r.autor}>
                  <p className="cassette-quote flex items-start font-medium">{r.texto}</p>
                  <p className="mt-1 text-sm text-muted-foreground">— {r.autor}</p>
                </li>
              ))}
            </ul>
          </Caja>
        </div>
      )}
      {rol === "local" && demo && (
        <Caja titulo="Próximos eventos">
          <ul className="divide-y divide-dotted">
            {PANEL.local.eventos.map((ev) => (
              <li key={ev.titulo} className="flex flex-wrap justify-between gap-2 py-3">
                <span className="font-semibold">{ev.titulo}</span>
                <span className="text-sm text-muted-foreground">
                  {fechaCorta(ev.fecha)} · {ev.apuntadas} bandas apuntadas
                </span>
              </li>
            ))}
          </ul>
        </Caja>
      )}
    </div>
  );
}

// ---------- Reservas ----------

function FilaReserva({ r, acciones }: { r: Reserva; acciones?: React.ReactNode }) {
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{r.con}</p>
          <p className="text-sm text-muted-foreground">
            {r.detalle} · {fechaCorta(r.inicio)} · {r.horas} h · {euros(r.importe)}
          </p>
        </div>
        <span
          className={cn("rounded-full px-3 py-1 text-xs font-semibold", ESTADOS[r.estado].clase)}
        >
          {ESTADOS[r.estado].texto}
        </span>
      </div>
      {r.mensaje && <p className="mt-2 text-sm">«{r.mensaje}»</p>}
      {acciones && <div className="mt-3 flex flex-wrap gap-2">{acciones}</div>}
    </li>
  );
}

function AccionesAnfitrion({ id, r }: { id: string; r: Reserva }) {
  if (r.estado !== "pendiente_aceptacion") return null;
  return (
    <>
      <Button
        variant="primary"
        size="sm"
        onClick={() => {
          responderReserva(id, r.id, r.importe === 0 ? "confirmada" : "pendiente_pago");
          toast.success(
            r.importe === 0 ? "Aceptada y confirmada" : "Aceptada: ahora le toca pagar",
          );
        }}
      >
        Aceptar
      </Button>
      <Button variant="secondary" size="sm" onClick={() => responderReserva(id, r.id, "rechazada")}>
        Rechazar
      </Button>
    </>
  );
}

function AccionesAlumno({ id, r }: { id: string; r: Reserva }) {
  if (r.estado === "pendiente_pago")
    return (
      <>
        <p
          role="note"
          className="flex w-full items-start gap-2 rounded-[14px] bg-band-tint px-3 py-2 text-sm"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {AVISO_PAGO}
        </p>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            responderReserva(id, r.id, "confirmada");
            toast.success("Pago simulado: reserva confirmada");
          }}
        >
          Pagar {euros(r.importe)} y confirmar
        </Button>
      </>
    );
  if (r.estado === "pendiente_aceptacion")
    return (
      <Button variant="ghost" size="sm" onClick={() => responderReserva(id, r.id, "rechazada")}>
        Cancelar petición
      </Button>
    );
  return null;
}

function Reservas({ rol, cuenta, espacio }: { rol: RolEjemplo; cuenta: Cuenta; espacio: Espacio }) {
  const anfitrion = rol !== "alumno";
  const grupos: { titulo: string; filtro: (r: Reserva) => boolean }[] = [
    {
      titulo: anfitrion ? "Por responder" : "Esperando respuesta",
      filtro: (r) => r.estado === "pendiente_aceptacion",
    },
    {
      titulo: anfitrion ? "Aceptadas, falta el pago" : "Por pagar",
      filtro: (r) => r.estado === "pendiente_pago",
    },
    {
      titulo: "Confirmadas",
      filtro: (r) => r.estado === "confirmada" && new Date(r.inicio) >= new Date(),
    },
    {
      titulo: "Historial",
      filtro: (r) =>
        r.estado === "rechazada" || (r.estado === "confirmada" && new Date(r.inicio) < new Date()),
    },
  ];
  return (
    <div>
      <Titulo
        accion={
          !anfitrion && (
            <Button asChild variant="secondary" size="sm">
              <Link to="/explorar" search={{ pista: "profes", instrumento: "", donde: "" }}>
                Pedir otra clase
              </Link>
            </Button>
          )
        }
      >
        {anfitrion ? "Solicitudes" : "Mis reservas"}
      </Titulo>
      {!cuenta.ejemplo && (
        <p className="mb-6 rounded-[20px] bg-muted p-5">
          Tus reservas reales (con pago) están en{" "}
          <Link to="/reservas" className="font-semibold underline">
            {anfitrion ? "Solicitudes" : "Mis reservas"}
          </Link>
          .
        </p>
      )}
      {espacio.reservas.length === 0 ? (
        <Vacio>Aquí aparecerán tus {anfitrion ? "solicitudes" : "reservas"}.</Vacio>
      ) : (
        <div className="space-y-6">
          {grupos.map((g) => {
            const lista = espacio.reservas.filter(g.filtro);
            if (!lista.length) return null;
            return (
              <Caja key={g.titulo} titulo={`${g.titulo} · ${lista.length}`}>
                <ul className="divide-y divide-dotted">
                  {lista.map((r) => (
                    <FilaReserva
                      key={r.id}
                      r={r}
                      acciones={
                        anfitrion ? (
                          <AccionesAnfitrion id={cuenta.id} r={r} />
                        ) : (
                          <AccionesAlumno id={cuenta.id} r={r} />
                        )
                      }
                    />
                  ))}
                </ul>
              </Caja>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------- Mensajes ----------

const OPCIONES_AVISO: { v: AvisosEmailT; t: string; d: string }[] = [
  { v: "cada", t: "Cada mensaje nuevo", d: "Te llega un email cada vez que alguien te escribe." },
  { v: "diario", t: "Un resumen al día", d: "Un solo email con los mensajes sin leer." },
  { v: "nunca", t: "Solo en la web", d: "Los ves al entrar en ¿tocamos?." },
];

function AvisosEmail({ cuenta }: { cuenta: Cuenta }) {
  const valor = useAvisosEmail(cuenta.id);
  return (
    <fieldset className="mb-6 rounded-[24px] bg-card p-5 shadow-cassette">
      <legend className="sr-only">Avisos por email</legend>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-sans text-lg font-semibold">¿Quieres que te avisemos por email?</h3>
        <span className="text-sm text-muted-foreground">a {cuenta.email || "tu email"}</span>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {OPCIONES_AVISO.map((o) => (
          <label
            key={o.v}
            className={cn(
              "cursor-pointer rounded-[16px] border-2 px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
              valor === o.v
                ? "border-foreground bg-venue-tint"
                : "border-border hover:border-foreground",
            )}
          >
            <input
              type="radio"
              name="avisos-email"
              className="sr-only"
              checked={valor === o.v}
              onChange={() => {
                guardarAvisosEmail(cuenta.id, o.v);
                toast.success("Preferencia guardada");
              }}
            />
            <span className="block font-semibold">{o.t}</span>
            <span className="block text-sm text-muted-foreground">{o.d}</span>
          </label>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Para responder, entra siempre aquí: toda la conversación queda en ¿tocamos? y nunca
        compartimos tu email ni tu teléfono. En el prototipo no se envían emails de verdad.
      </p>
    </fieldset>
  );
}

function Mensajes({ cuenta, espacio }: { cuenta: Cuenta; espacio: Espacio }) {
  const [abierta, setAbierta] = useState<string | null>(espacio.conversaciones[0]?.id ?? null);
  const [texto, setTexto] = useState("");
  const conv: Conversacion | undefined = espacio.conversaciones.find((c) => c.id === abierta);
  useEffect(() => {
    if (conv && !conv.leida) marcarLeida(cuenta.id, conv.id);
  }, [conv, cuenta.id]);

  return (
    <div>
      <Titulo>Mensajes</Titulo>
      <AvisosEmail cuenta={cuenta} />
      {espacio.conversaciones.length === 0 ? (
        <Vacio>
          Cuando pidas una clase, reserves un local o una banda te acepte, podréis hablar aquí.
        </Vacio>
      ) : (
        <div className="grid overflow-hidden rounded-[24px] bg-card shadow-cassette md:grid-cols-[280px_1fr]">
          <ul className="border-b border-dotted md:border-b-0 md:border-r">
            {espacio.conversaciones.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setAbierta(c.id)}
                  className={cn(
                    "w-full px-5 py-4 text-left transition-colors hover:bg-muted",
                    c.id === abierta && "bg-muted",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{c.con}</span>
                    {!c.leida && (
                      <span className="h-2.5 w-2.5 rounded-full bg-coral" aria-label="Sin leer" />
                    )}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {c.mensajes.at(-1)?.texto}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {conv && (
            <div className="flex min-h-[420px] flex-col">
              <div className="border-b border-dotted px-6 py-4">
                <p className="font-semibold">{conv.con}</p>
                <p className="text-sm text-muted-foreground">{conv.sobre}</p>
              </div>
              <ol className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
                {conv.mensajes.map((m, i) => (
                  <li
                    key={i}
                    className={cn("flex", m.de === "yo" ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[80%] rounded-[18px] px-4 py-2.5",
                        m.de === "yo" ? "bg-primary text-primary-foreground" : "bg-muted",
                      )}
                    >
                      <p>{m.texto}</p>
                      <p className="mt-1 text-[11px] opacity-70">{fechaCorta(m.fecha)}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <form
                className="flex gap-2 border-t border-dotted p-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!texto.trim()) return;
                  escribir(
                    cuenta.id,
                    { con: conv.con, tipo: conv.tipo, sobre: conv.sobre },
                    texto.trim(),
                  );
                  setTexto("");
                }}
              >
                <label htmlFor="mensaje" className="sr-only">
                  Escribe un mensaje
                </label>
                <Input
                  id="mensaje"
                  placeholder="Escribe un mensaje…"
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="pop"
                  aria-label="Enviar"
                  className="min-h-[52px] px-5"
                >
                  <Send />
                </Button>
              </form>
            </div>
          )}
        </div>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        En el prototipo los mensajes son de ejemplo y las respuestas se simulan.
      </p>
    </div>
  );
}

// ---------- Favoritos ----------

function Favoritos({ espacio }: { espacio: Espacio }) {
  const { data: profes = [] } = useQuery(profesQuery);
  const { data: locales = [] } = useQuery(localesQuery);
  const { bandas } = useBandas();
  type Item = {
    clave: string;
    tipo: TipoFavorito;
    id: string;
    nombre: string;
    sub: string;
    enlace: "profe" | "banda" | "local";
  };
  const items = espacio.favoritos.flatMap((clave): Item[] => {
    const [tipo, ...resto] = clave.split(":");
    const id = resto.join(":");
    if (tipo === "profe" || tipo === "escuela") {
      const p = profes.find((x) => x.id === id);
      return p
        ? [
            {
              clave,
              tipo: tipo as TipoFavorito,
              id,
              nombre: p.nombre,
              sub: [p.zona, p.ciudad].filter(Boolean).join(", "),
              enlace: "profe" as const,
            },
          ]
        : [];
    }
    if (tipo === "banda") {
      const b = bandas.find((x) => x.id === id);
      return b
        ? [
            {
              clave,
              tipo: "banda" as TipoFavorito,
              id,
              nombre: b.nombre,
              sub: `${b.zona}, ${b.ciudad}`,
              enlace: "banda" as const,
            },
          ]
        : [];
    }
    if (tipo === "local") {
      const l = locales.find((x) => x.id === id);
      return l
        ? [
            {
              clave,
              tipo: "local" as TipoFavorito,
              id,
              nombre: l.nombre,
              sub: l.ciudad ?? "",
              enlace: "local" as const,
            },
          ]
        : [];
    }
    return [];
  });
  const ETIQUETA: Record<TipoFavorito, string> = {
    profe: "Profe",
    escuela: "Escuela",
    banda: "Banda",
    local: "Local",
  };
  return (
    <div>
      <Titulo>Favoritos</Titulo>
      {items.length === 0 ? (
        <Vacio>
          Pulsa el corazón en cualquier profe, escuela, banda o local para guardarlo aquí.
        </Vacio>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {items.map((it) => (
            <li
              key={it.clave}
              className="flex items-center gap-4 rounded-[20px] bg-card p-5 shadow-cassette"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase text-muted-foreground">
                  {ETIQUETA[it.tipo]}
                </p>
                {it.enlace === "profe" ? (
                  <Link
                    to="/profe/$id"
                    params={{ id: it.id }}
                    className="font-semibold underline-offset-4 hover:underline"
                  >
                    {it.nombre}
                  </Link>
                ) : it.enlace === "banda" ? (
                  <Link
                    to="/banda/$id"
                    params={{ id: it.id }}
                    className="font-semibold underline-offset-4 hover:underline"
                  >
                    {it.nombre}
                  </Link>
                ) : (
                  <Link
                    to="/explorar"
                    search={{ pista: "locales", instrumento: "", donde: "" }}
                    className="font-semibold underline-offset-4 hover:underline"
                  >
                    {it.nombre}
                  </Link>
                )}
                <p className="text-sm text-muted-foreground">{it.sub}</p>
              </div>
              <Favorito tipo={it.tipo} id={it.id} nombre={it.nombre} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------- Bandas ----------

function Bandas({ cuenta }: { cuenta: Cuenta }) {
  const { bandas, peticiones } = useBandas();
  const mias = bandas.filter((b) => b.creadorId === cuenta.id);
  const recibidas = peticiones.filter(
    (p) => mias.some((b) => b.id === p.bandaId) && p.estado === "pendiente",
  );
  const enviadas = peticiones.filter((p) => p.solicitanteId === cuenta.id);
  return (
    <div>
      <Titulo
        accion={
          <Button asChild variant="secondary" size="sm">
            <Link to="/mis-bandas">Gestionar mis bandas</Link>
          </Button>
        }
      >
        Bandas
      </Titulo>
      <div className="grid gap-4 sm:grid-cols-3">
        <Dato icono={Users} valor={mias.length} texto="Bandas que has creado" tono="bg-band-tint" />
        <Dato
          icono={Inbox}
          valor={recibidas.length}
          texto="Peticiones por responder"
          tono="bg-coral/15"
        />
        <Dato
          icono={Send}
          valor={enviadas.length}
          texto="Peticiones que has enviado"
          tono="bg-muted"
        />
      </div>
      {enviadas.length > 0 && (
        <Caja titulo="Tus peticiones">
          <ul className="divide-y divide-dotted">
            {enviadas.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Link
                  to="/banda/$id"
                  params={{ id: p.bandaId }}
                  className="font-semibold underline"
                >
                  {p.bandaNombre}
                </Link>
                <span className="text-sm text-muted-foreground">
                  {p.estado === "aceptada"
                    ? "Aceptada · tenéis un chat abierto"
                    : p.estado === "pendiente"
                      ? "Esperando respuesta"
                      : "Rechazada"}
                </span>
              </li>
            ))}
          </ul>
        </Caja>
      )}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        {mias.map((b) => (
          <BandaCard key={b.id} b={b} />
        ))}
      </div>
      {mias.length === 0 && enviadas.length === 0 && (
        <div className="mt-6">
          <Vacio>
            Aún no estás en ninguna banda.{" "}
            <Link
              to="/explorar"
              search={{ pista: "bandas", instrumento: "", donde: "" }}
              className="font-semibold underline"
            >
              Mira las que buscan músicos
            </Link>{" "}
            o{" "}
            <Link to="/crear-banda" className="font-semibold underline">
              crea la tuya
            </Link>
            .
          </Vacio>
        </div>
      )}
    </div>
  );
}

// ---------- Paneles propios de cada rol ----------

function Alumnos() {
  return (
    <div>
      <Titulo>Mis alumnos</Titulo>
      <div className="overflow-x-auto rounded-[24px] bg-card shadow-cassette">
        <table className="w-full text-left">
          <thead className="border-b border-dotted text-sm text-muted-foreground">
            <tr>
              <th className="px-6 py-4 font-semibold">Alumno</th>
              <th className="px-6 py-4 font-semibold">Nivel</th>
              <th className="px-6 py-4 font-semibold">Clases</th>
              <th className="px-6 py-4 font-semibold">Próxima clase</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dotted">
            {PANEL.profe.alumnos.map((a) => (
              <tr key={a.nombre}>
                <td className="px-6 py-4 font-semibold">{a.nombre}</td>
                <td className="px-6 py-4">{a.nivel}</td>
                <td className="px-6 py-4">{a.clases}</td>
                <td className="px-6 py-4">{fechaCorta(a.proxima)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Más adelante: añadir alumnos que vienen de fuera de la web, notas de cada clase y material
        compartido.
      </p>
    </div>
  );
}

function Grupos() {
  return (
    <div className="space-y-6">
      <Titulo>Grupos y equipo</Titulo>
      <Caja titulo="Grupos de este trimestre">
        <ul className="space-y-4">
          {PANEL.escuela.grupos.map((g) => (
            <li key={g.nombre}>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-semibold">{g.nombre}</span>
                <span className="text-sm text-muted-foreground">
                  {g.horario} · {g.ocupadas}/{g.plazas} plazas
                  {g.ocupadas >= g.plazas && " · completo"}
                </span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full",
                    g.ocupadas >= g.plazas ? "bg-coral" : "bg-school",
                  )}
                  style={{ width: `${(g.ocupadas / g.plazas) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </Caja>
      <Caja titulo="Equipo">
        <ul className="grid gap-3 sm:grid-cols-3">
          {PANEL.escuela.equipo.map((p) => (
            <li key={p.nombre} className="rounded-[16px] bg-muted p-4">
              <p className="font-semibold">{p.nombre}</p>
              <p className="text-sm text-muted-foreground">{p.instrumento}</p>
            </li>
          ))}
        </ul>
      </Caja>
    </div>
  );
}

function Agenda({ espacio }: { espacio: Espacio }) {
  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
  const mismaFecha = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  return (
    <div>
      <Titulo>Agenda de salas</Titulo>
      <div className="overflow-x-auto rounded-[24px] bg-card shadow-cassette">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-dotted">
            <tr>
              <th className="px-4 py-3 font-semibold">Sala</th>
              {dias.map((d) => (
                <th key={d.toISOString()} className="px-3 py-3 font-semibold capitalize">
                  {d.toLocaleDateString("es-ES", { weekday: "short", day: "numeric" })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-dotted">
            {PANEL.local.salas.map((sala) => (
              <tr key={sala}>
                <td className="px-4 py-4 font-semibold">{sala}</td>
                {dias.map((d) => {
                  const rs = espacio.reservas.filter(
                    (r) =>
                      r.detalle.includes(sala) &&
                      r.estado !== "rechazada" &&
                      mismaFecha(new Date(r.inicio), d),
                  );
                  return (
                    <td key={d.toISOString()} className="px-2 py-2 align-top">
                      {rs.map((r) => (
                        <div
                          key={r.id}
                          className={cn(
                            "mb-1 rounded-[10px] px-2 py-1 text-xs",
                            r.estado === "confirmada" ? "bg-venue-tint" : "bg-muted",
                          )}
                        >
                          <strong>
                            {new Date(r.inicio).toLocaleTimeString("es-ES", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </strong>{" "}
                          {r.con.split(" · ").at(-1)}
                          {r.estado !== "confirmada" && " (pendiente)"}
                        </div>
                      ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Verde: confirmada. Gris: esperando respuesta o pago.
      </p>
    </div>
  );
}
