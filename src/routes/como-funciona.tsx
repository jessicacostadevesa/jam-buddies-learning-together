import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarCheck,
  CreditCard,
  Heart,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { tracks, type Track } from "@/components/Cassette";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { entrarEjemplo, type RolEjemplo } from "@/lib/espacio";
import { cn } from "@/lib/utils";

type Perfil = "alumno" | "banda" | "profe" | "escuela" | "local";
const PERFILES: Perfil[] = ["alumno", "banda", "profe", "escuela", "local"];

export const Route = createFileRoute("/como-funciona")({
  validateSearch: (s: Record<string, unknown>): { perfil?: Perfil } =>
    PERFILES.includes(s["perfil"] as Perfil) ? { perfil: s["perfil"] as Perfil } : {},
  head: () => ({
    meta: [
      { title: "Cómo funciona — ¿tocamos?" },
      {
        name: "description",
        content:
          "Paso a paso: cómo encontrar profe, montar banda y reservar local, y cómo reciben peticiones profes, escuelas y locales.",
      },
    ],
  }),
  component: ComoFunciona,
});

type Paso = { titulo: string; texto: string; icono: LucideIcon };
type Guia = {
  pista: Track;
  etiqueta: string;
  titulo: string;
  intro: string;
  pasos: Paso[];
  espacio: string[];
  ejemplo?: RolEjemplo;
  cta: {
    texto: string;
    to: "/explorar" | "/auth" | "/crear-banda";
    search?: Record<string, string>;
  };
};

const GUIAS: Record<Perfil, Guia> = {
  alumno: {
    pista: "profes",
    etiqueta: "Quiero aprender",
    titulo: "Si quieres aprender a tocar",
    intro:
      "Encuentra un profe o una escuela que enseñe con canciones desde el primer día, pide tu clase y paga solo cuando te la acepten.",
    pasos: [
      {
        icono: Search,
        titulo: "Busca sin registrarte",
        texto:
          "En Explorar filtra por instrumento, zona, nivel y modalidad (en su aula, a domicilio u online). Cada ficha muestra precio, horarios, fotos y vídeos de sus clases y la música que le gusta.",
      },
      {
        icono: Heart,
        titulo: "Guarda tus favoritos",
        texto:
          "Pulsa el corazón para guardar profes, escuelas, bandas o locales y compararlos luego con calma en tu espacio.",
      },
      {
        icono: CalendarCheck,
        titulo: "Pide tu clase",
        texto:
          "Elige uno de sus huecos libres (o propón otro), la duración y cuéntale qué quieres trabajar. Si aún no tienes cuenta, la creas en ese mismo formulario: solo nombre, email y contraseña.",
      },
      {
        icono: MessageCircle,
        titulo: "Te responde",
        texto:
          "El profe o la escuela acepta o rechaza la petición. Lo ves en «Mis reservas» y podéis hablar por mensajes. Mientras no esté aceptada puedes cancelarla.",
      },
      {
        icono: CreditCard,
        titulo: "Pagas y listo",
        texto:
          "Con la petición aceptada pagas con tarjeta en la propia web y la clase queda confirmada. Hazlo cuanto antes: el hueco no queda reservado hasta que pagas y, si otra persona paga antes esa misma hora, se la queda. El precio es el de su ficha, sin comisiones ni recargos.",
      },
    ],
    espacio: [
      "Tus próximas clases y ensayos, y lo que tienes pendiente de pagar",
      "Mensajes con tus profes, locales y bandas",
      "Tus favoritos guardados",
      "Bandas que buscan justo lo que tú tocas",
    ],
    ejemplo: "alumno",
    cta: { texto: "Buscar profe", to: "/explorar", search: { pista: "profes" } },
  },
  banda: {
    pista: "bandas",
    etiqueta: "Busco banda",
    titulo: "Si quieres tocar con otros",
    intro:
      "Únete a una banda que busca lo que tú tocas o crea la tuya. Aquí no hay pagos: solo conectamos a músicos que encajan.",
    pasos: [
      {
        icono: Search,
        titulo: "Mira las bandas abiertas",
        texto:
          "En Explorar → Bandas ves estilo, nivel, zona, cuántos son, qué instrumentos buscan y cuándo ensayan.",
      },
      {
        icono: UserPlus,
        titulo: "Pide unirte (o crea tu banda)",
        texto:
          "Dices qué tocarías y te presentas en dos líneas. Si prefieres empezar tú, crea la banda indicando qué buscáis: los músicos te pedirán unirse.",
      },
      {
        icono: ShieldCheck,
        titulo: "La banda decide",
        texto: "Quien crea la banda acepta o rechaza cada petición desde «Mis bandas».",
      },
      {
        icono: MessageCircle,
        titulo: "Habláis por el chat",
        texto:
          "Al aceptarte, se abre un chat entre vosotros dentro de ¿tocamos? para conoceros y quedar. No compartimos emails ni teléfonos. Después, reservad un local de ensayo desde la propia web.",
      },
    ],
    espacio: [
      "Las bandas que has creado y las peticiones que te llegan",
      "Las peticiones que has enviado y su respuesta",
      "Un chat con cada banda que te acepta",
    ],
    ejemplo: "alumno",
    cta: { texto: "Ver bandas", to: "/explorar", search: { pista: "bandas" } },
  },
  profe: {
    pista: "profes",
    etiqueta: "Soy profe",
    titulo: "Si das clases particulares",
    intro:
      "Crea tu ficha gratis y recibe peticiones de alumnos que empiezan, filtrados por instrumento, nivel y zona. Tú decides a quién aceptas.",
    pasos: [
      {
        icono: UserPlus,
        titulo: "Crea tu ficha",
        texto:
          "Instrumentos, estilos, niveles que enseñas, modalidad, precio por hora y una frase que te defina. Añade un vídeo de presentación, fotos de tus clases y la música que te gusta (Spotify).",
      },
      {
        icono: CalendarCheck,
        titulo: "Publica tus horarios",
        texto:
          "Elige un horario abierto (las franjas de la semana en que aceptas clases) o clases con día y hora fijos. El alumno verá tus huecos al pedir.",
      },
      {
        icono: ShieldCheck,
        titulo: "Verifícate",
        texto:
          "Sube un vídeo, un título o un enlace que demuestre tu experiencia. El equipo lo revisa y tu ficha muestra la etiqueta «Verificada». Esos documentos nunca se publican.",
      },
      {
        icono: MessageCircle,
        titulo: "Acepta o rechaza",
        texto:
          "Cada petición llega con fecha, duración, importe y mensaje del alumno. La aceptas o la rechazas desde tu espacio, y podéis hablar por mensajes.",
      },
      {
        icono: CreditCard,
        titulo: "Cobra sin comisiones",
        texto:
          "El alumno paga con tarjeta al aceptar tú y la clase queda confirmada. Sin cuotas ni comisiones.",
      },
    ],
    espacio: [
      "Solicitudes por responder y clases de la semana",
      "Tus alumnos, ingresos y visitas a tu ficha",
      "Tus horarios, fotos y vídeos",
      "Mensajes y reseñas",
    ],
    ejemplo: "profe",
    cta: { texto: "Crear mi ficha", to: "/auth", search: { rol: "profesor" } },
  },
  escuela: {
    pista: "escuelas",
    etiqueta: "Tengo una escuela",
    titulo: "Si tienes una escuela de música",
    intro:
      "Da a conocer tus cursos, tu equipo y tus bandas de alumnos. Recibe peticiones de información y clases de prueba.",
    pasos: [
      {
        icono: UserPlus,
        titulo: "Crea la ficha de la escuela",
        texto:
          "Cursos, edades, servicios, equipo de profes, precio orientativo y si ofreces clase de prueba. Con vídeo de presentación y fotos de las aulas.",
      },
      {
        icono: CalendarCheck,
        titulo: "Publica tus grupos",
        texto:
          "Indica tus clases con día y hora fijos (por ejemplo, «Batería iniciación, martes 18:00») y las plazas libres. Si también das clases sueltas, añade un horario abierto.",
      },
      {
        icono: ShieldCheck,
        titulo: "Verifícate",
        texto:
          "Como los profes, sube la documentación de la escuela para conseguir la etiqueta «Verificada».",
      },
      {
        icono: MessageCircle,
        titulo: "Responde y llena plazas",
        texto:
          "Te llegan peticiones de información y de clase de prueba. Las aceptas desde tu espacio y hablas con cada alumno por mensajes.",
      },
      {
        icono: Heart,
        titulo: "Monta bandas de alumnos",
        texto: "Crea bandas de la escuela para que tus alumnos (y otros músicos) pidan unirse.",
      },
    ],
    espacio: [
      "Solicitudes, grupos y ocupación de plazas",
      "Tu equipo y tus bandas de alumnos",
      "Horarios, fotos y vídeos de la escuela",
    ],
    ejemplo: "escuela",
    cta: { texto: "Crear la ficha de mi escuela", to: "/auth", search: { rol: "profesor" } },
  },
  local: {
    pista: "locales",
    etiqueta: "Tengo un local",
    titulo: "Si tienes un local de ensayo o una sala",
    intro:
      "Sal en el mapa de locales y llena tus horas de ensayo con bandas que empiezan. Anuncia tus jams y conciertos.",
    pasos: [
      {
        icono: UserPlus,
        titulo: "Crea la ficha del local",
        texto:
          "Tipo de espacio (sala de ensayo, bar con música, sala de conciertos…), dirección, precio por hora, equipo disponible, fotos y vídeos de tus salas.",
      },
      {
        icono: Search,
        titulo: "Apareces en el mapa",
        texto:
          "Los músicos te encuentran por zona y por lo que ofreces: ensayar, jams o conciertos.",
      },
      {
        icono: MessageCircle,
        titulo: "Recibe reservas",
        texto:
          "Las bandas piden día, hora y duración. Aceptas o rechazas según tu agenda de salas.",
      },
      {
        icono: CreditCard,
        titulo: "Cobra al confirmar",
        texto:
          "La banda paga con tarjeta cuando aceptas y la reserva queda confirmada en tu agenda. Sin comisiones.",
      },
    ],
    espacio: [
      "Solicitudes de ensayo y agenda de 7 días por sala",
      "Próximos eventos (jams y conciertos)",
      "Ingresos, visitas, fotos y vídeos",
    ],
    ejemplo: "local",
    cta: { texto: "Dar de alta mi local", to: "/auth", search: { rol: "local" } },
  },
};

const ESTADOS = [
  { titulo: "Pedida", texto: "El alumno o la banda envía la petición. Aún no paga nada." },
  {
    titulo: "Aceptada",
    texto:
      "El profe, la escuela o el local la acepta. Falta el pago: paga pronto, porque el hueco es para quien paga primero.",
  },
  { titulo: "Confirmada", texto: "Pagada con tarjeta. Queda en la agenda de los dos." },
];

const FAQ = [
  {
    q: "¿Cómo hablo con un profe, una banda o un local?",
    a: "Por el chat de ¿tocamos?, en «Mensajes» de tu espacio. Toda la comunicación pasa por aquí: no compartimos emails ni teléfonos. Si quieres, te avisamos por email de cada mensaje nuevo o con un resumen al día; lo eliges en «Mensajes».",
  },
  {
    q: "¿Cuánto cuesta usar ¿tocamos?",
    a: "Para alumnos y músicos, nada: pagas solo la clase o el ensayo al precio de la ficha. Para profes, escuelas y locales también es gratis y sin comisiones.",
  },
  {
    q: "¿Tengo que registrarme para mirar?",
    a: "No. Puedes buscar, ver fichas y probar los formularios sin cuenta. Solo te pedimos nombre, email y contraseña al enviar tu primera petición.",
  },
  {
    q: "¿Cuándo pago?",
    a: "Solo cuando el profe, la escuela o el local acepta tu petición. Hasta entonces puedes cancelarla sin coste.",
  },
  {
    q: "¿Quién ve mis datos?",
    a: "Tu ficha pública muestra solo lo necesario para encontrarte. Toda la comunicación va por el chat de la plataforma: nunca compartimos tu email ni tu teléfono, y tus datos fiscales y documentos de verificación nunca se publican.",
  },
  {
    q: "¿Cómo sé que un profe es de fiar?",
    a: "Los profes y escuelas que han pasado la revisión del equipo llevan la etiqueta «Verificada» en su ficha.",
  },
];

function ComoFunciona() {
  const { perfil = "alumno" } = Route.useSearch();
  const navigate = useNavigate();
  const g = GUIAS[perfil];
  const t = tracks[g.pista];

  return (
    <div>
      <SiteHeader />
      <main>
        <section className="page-width py-10 md:py-14">
          <p className="handwritten">paso a paso</p>
          <h1 className="mt-2 max-w-3xl text-4xl md:text-5xl">Cómo funciona ¿tocamos?</h1>
          <p className="mt-4 max-w-3xl text-lg text-muted-foreground">
            ¿tocamos? junta en un mismo sitio a quien empieza a tocar con profes, escuelas, otros
            músicos y locales. Elige qué te trae por aquí y te contamos el camino completo, desde
            que entras hasta que reservas.
          </p>

          <div
            role="tablist"
            aria-label="Elige tu perfil"
            className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5"
          >
            {PERFILES.map((p) => {
              const tr = tracks[GUIAS[p].pista];
              const Icon = tr.icon;
              const activo = p === perfil;
              return (
                <Link
                  key={p}
                  role="tab"
                  aria-selected={activo}
                  to="/como-funciona"
                  search={{ perfil: p }}
                  replace
                  resetScroll={false}
                  className={cn(
                    "flex items-center gap-3 rounded-[20px] border-2 p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activo
                      ? `${tr.tint} border-foreground shadow-cassette`
                      : "border-border bg-card hover:-translate-y-0.5 hover:border-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                      tr.color,
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-semibold leading-tight">{GUIAS[p].etiqueta}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="page-width pb-10">
          <div className="flex flex-col gap-4 rounded-[24px] border-2 border-foreground bg-card p-6 shadow-cassette md:flex-row md:items-center">
            <Sparkles className="h-8 w-8 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h2 className="text-2xl">Cuanto más completo tu perfil, mejor encajas</h2>
              <p className="mt-2 max-w-3xl text-muted-foreground">
                Seas alumno, profe, escuela, banda o local: cuantos más datos pongas en tu perfil
                (instrumentos, nivel, estilos, la música que te gusta, zona, horarios, fotos y
                vídeos…), más fácil es que conectes con la gente adecuada. Te mostramos a quien
                encaja contigo y los demás confían más en un perfil completo.
              </p>
            </div>
          </div>
        </section>

        <section className={cn("py-12", t.tint)} aria-labelledby="guia-titulo">
          <div className="page-width">
            <h2 id="guia-titulo" className="text-3xl md:text-4xl">
              {g.titulo}
            </h2>
            <p className="mt-4 max-w-3xl text-lg">{g.intro}</p>
            <ol className="mt-8 space-y-4">
              {g.pasos.map((p, i) => {
                const Icon = p.icono;
                return (
                  <li
                    key={p.titulo}
                    className="flex gap-5 rounded-[24px] bg-card p-6 shadow-cassette"
                  >
                    <span className="font-display text-4xl text-primary">0{i + 1}</span>
                    <div>
                      <h3 className="flex items-center gap-2 text-xl">
                        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                        {p.titulo}
                      </h3>
                      <p className="mt-2 max-w-3xl leading-relaxed text-muted-foreground">
                        {p.texto}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="rounded-[24px] bg-card p-6 shadow-cassette">
                <h3 className="text-2xl">Qué tendrás en tu espacio</h3>
                <ul className="mt-4 space-y-2">
                  {g.espacio.map((x) => (
                    <li key={x} className="flex gap-2">
                      <span className="text-primary">♪</span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-between gap-4 rounded-[24px] bg-foreground p-6 text-background">
                <div>
                  <h3 className="text-2xl">¿Lo pruebas?</h3>
                  <p className="mt-2 opacity-80">
                    Empieza ya o entra como un perfil de ejemplo para ver cómo es por dentro, sin
                    registrarte.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button asChild variant="primary">
                    <Link to={g.cta.to} search={g.cta.search as never}>
                      {g.cta.texto}
                    </Link>
                  </Button>
                  {g.ejemplo && (
                    <Button
                      variant="secondary"
                      className="border-background text-background hover:bg-background/10"
                      onClick={() => {
                        entrarEjemplo(g.ejemplo!);
                        void navigate({ to: "/mi-espacio" });
                      }}
                    >
                      Ver un ejemplo por dentro
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="page-width py-14">
          <h2 className="text-3xl md:text-4xl">Así avanza una reserva</h2>
          <p className="mt-4 max-w-3xl text-lg text-muted-foreground">
            Clases y ensayos siguen siempre los mismos tres pasos. Las bandas no tienen pago: al
            aceptarse, se abre un chat entre vosotros.
          </p>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {ESTADOS.map((e, i) => (
              <li key={e.titulo} className="relative rounded-[24px] bg-card p-6 shadow-cassette">
                <span className="text-xs font-bold uppercase text-muted-foreground">
                  Paso {i + 1}
                </span>
                <h3 className="mt-1 text-2xl">{e.titulo}</h3>
                <p className="mt-2 text-muted-foreground">{e.texto}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-muted-foreground">
            Si se rechaza o se cancela antes de pagar, no se cobra nada.
          </p>
        </section>

        <section className="page-width border-t border-dotted py-14">
          <h2 className="text-3xl md:text-4xl">Preguntas frecuentes</h2>
          <Accordion type="single" collapsible className="mt-6 max-w-3xl">
            {FAQ.map((p) => (
              <AccordionItem key={p.q} value={p.q}>
                <AccordionTrigger className="text-left text-lg">{p.q}</AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground">
                  {p.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </main>
    </div>
  );
}
