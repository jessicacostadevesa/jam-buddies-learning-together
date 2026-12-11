import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck, CreditCard, Lock, Mail, Search, UserPen } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { CassetteLogo, CassetteStripes, TrackCode } from "@/components/Cassette";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { demoAlumnos } from "@/lib/demo-data";
import hero from "@/assets/hero-jam.jpg";

export const Route = createFileRoute("/para-profes")({
  head: () => ({
    meta: [
      { title: "Para profes, escuelas y locales — ¿tocamos?" },
      {
        name: "description",
        content:
          "Crea tu ficha gratis, recibe peticiones de alumnos y bandas que empiezan y cobra con tarjeta sin comisiones.",
      },
      { property: "og:title", content: "Consigue alumnos con ganas — ¿tocamos?" },
      {
        property: "og:description",
        content: "Tu ficha de profe, escuela o local para conectar con músicos que empiezan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ParaProfes,
});

const perfiles = [
  {
    track: "profes",
    rol: "profesor",
    title: "Profe particular",
    items: [
      "Alumnos que empiezan, filtrados por tu instrumento, zona y nivel",
      "Clases en tu aula, a domicilio u online",
      "Etiqueta «Verificada» tras revisar tu experiencia",
    ],
  },
  {
    track: "escuelas",
    rol: "profesor",
    title: "Escuela",
    items: [
      "Da a conocer tus cursos, tu equipo y tus bandas de alumnos",
      "Ofrece una clase de prueba gratis si quieres",
      "Recibe peticiones de información y de clase",
    ],
  },
  {
    track: "locales",
    rol: "local",
    title: "Local",
    items: [
      "Sal en el mapa de locales con tu precio por hora",
      "Llena horas de ensayo con bandas que empiezan",
      "Anuncia tus jams, open mics y conciertos",
    ],
  },
] as const;

const pasos = [
  {
    icon: UserPen,
    titulo: "Crea tu ficha gratis",
    texto:
      "Cuenta cómo enseñas o cómo es tu local, tu precio por hora, tus horarios y tus estilos.",
  },
  {
    icon: BadgeCheck,
    titulo: "Verifícate (profes y escuelas)",
    texto:
      "Sube un vídeo, un documento o un enlace. El equipo lo revisa y te da la etiqueta «Verificada».",
  },
  {
    icon: Search,
    titulo: "Te encuentran",
    texto:
      "Apareces en el buscador por instrumento, zona, nivel y modalidad. Los locales, también en el mapa.",
  },
  {
    icon: Mail,
    titulo: "Recibes peticiones",
    texto: "Las ves en «Solicitudes» y decides si aceptas. Tú tienes siempre la última palabra.",
  },
];

const reservaPasos = [
  {
    titulo: "El alumno o la banda te pide una fecha",
    texto:
      "Elige día, hora y duración (de 30 minutos a 8 horas, con al menos 1 hora de antelación) y puede dejarte un mensaje.",
  },
  {
    titulo: "El importe se calcula solo",
    texto: "Tu precio por hora × las horas pedidas. Sin sorpresas para nadie.",
  },
  {
    titulo: "Tú aceptas o rechazas",
    texto: "Desde «Solicitudes». Si rechazas, puedes explicar el motivo.",
  },
  {
    titulo: "El alumno paga con tarjeta",
    texto: "Pago seguro en la propia web. Hasta que aceptas, no se cobra nada.",
  },
  {
    titulo: "Reserva confirmada",
    texto: "La reserva queda «Confirmada y pagada» para los dos.",
  },
];

const estados = [
  ["Esperando respuesta", "Te han pedido una fecha y falta que respondas."],
  ["Aceptada · falta pagar", "Has aceptado; el alumno o la banda tiene que pagar."],
  ["Confirmada y pagada", "Todo listo: nos vemos en clase o en el local."],
  ["Rechazada / Cancelada", "No se ha cobrado nada. Se puede cancelar antes del pago."],
];

const dias: Record<string, string> = {
  lunes: "lunes",
  martes: "martes",
  miercoles: "miércoles",
  jueves: "jueves",
  viernes: "viernes",
  sabado: "sábados",
  domingo: "domingos",
};
const franjas: Record<string, string> = { manana: "mañana", tarde: "tarde", noche: "noche" };
const niveles: Record<string, string> = {
  inicial: "empieza de cero",
  intermedio: "ya toca algo",
  avanzado: "avanzado",
};

const preguntas = [
  {
    q: "¿Cuánto cuesta?",
    a: "Nada. Crear la ficha es gratis y en esta fase no cobramos ninguna comisión por las reservas: el alumno paga tu precio y es para ti.",
  },
  {
    q: "¿Qué tipo de alumnos voy a encontrar?",
    a: "Sobre todo gente que empieza o que ya toca un poco y quiere tocar con otros. Buscan clases prácticas, con canciones, más que teoría.",
  },
  {
    q: "¿Tengo que aceptar todas las peticiones?",
    a: "No. Cada petición la aceptas o la rechazas tú. Hasta que aceptas, el alumno no paga nada.",
  },
  {
    q: "¿Qué pasa si alguien cancela?",
    a: "Tanto tú como el alumno podéis cancelar mientras la reserva no esté pagada. Una vez pagada, lo habláis entre vosotros.",
  },
  {
    q: "¿Puedo dar clases online o a domicilio?",
    a: "Sí. En tu ficha eliges dónde das clase: en tu aula, a domicilio u online. Los alumnos pueden filtrar por ello.",
  },
  {
    q: "¿Puedo ofrecer una clase de prueba?",
    a: "Las escuelas pueden indicar en su ficha que ofrecen una clase de prueba gratis.",
  },
];

function ParaProfes() {
  return (
    <div>
      <SiteHeader />
      <main>
        {/* 1. Qué es */}
        <section className="page-width grid items-center gap-10 py-14 md:grid-cols-2">
          <div>
            <p className="handwritten">para profes, escuelas y locales</p>
            <h1 className="mt-4 text-4xl md:text-5xl">
              Consigue alumnos con ganas, sin tener que buscarlos
            </h1>
            <p className="mt-5 text-lg text-muted-foreground">
              ¿tocamos? conecta a profes, escuelas y locales con músicos que empiezan y quieren
              aprender tocando. Tú pones tu ficha; ellos te encuentran y te piden fecha.
            </p>
            <p className="mt-3 font-semibold">Gratis y sin comisiones.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="primary" size="lg">
                <Link to="/auth" search={{ rol: "profesor" }}>
                  Soy profe o escuela
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link to="/auth" search={{ rol: "local" }}>
                  Tengo un local
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative">
            <img
              src={hero}
              width={1536}
              height={1024}
              className="aspect-[3/2] w-full rounded-[32px] object-cover"
              alt="Músicos compartiendo un ensayo"
            />
            <div className="absolute bottom-5 right-5 rounded-[20px] bg-background p-4 shadow-cassette">
              <CassetteLogo />
              <p className="mt-2 font-display text-xl">Tu manera de enseñar</p>
            </div>
          </div>
        </section>

        {/* 2. Qué te ofrece */}
        <section className="bg-muted py-14">
          <div className="page-width">
            <h2 className="text-3xl md:text-4xl">Qué te ofrece ¿tocamos?</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {perfiles.map((x) => (
                <article
                  key={x.track}
                  className="flex flex-col overflow-hidden rounded-[24px] bg-background shadow-cassette"
                >
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-3">
                      <TrackCode track={x.track} />
                      <h3 className="text-2xl">{x.title}</h3>
                    </div>
                    <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
                      {x.items.map((i) => (
                        <li key={i}>· {i}</li>
                      ))}
                    </ul>
                    <Button asChild variant="secondary" className="mt-6 self-start">
                      <Link to="/auth" search={{ rol: x.rol }}>
                        Crear ficha
                      </Link>
                    </Button>
                  </div>
                  <CassetteStripes />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Cómo funciona */}
        <section className="page-width py-14">
          <h2 className="text-3xl md:text-4xl">Cómo funciona</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pasos.map((p, i) => (
              <li key={p.titulo} className="rounded-[24px] bg-card p-6 shadow-cassette">
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl text-primary">0{i + 1}</span>
                  <p.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-xl">{p.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 4. Reservas y pagos */}
        <section className="bg-teacher-tint py-14">
          <div className="page-width grid gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-xs font-bold">
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                RESERVAS Y PAGOS
              </span>
              <h2 className="mt-4 text-3xl md:text-4xl">Así funciona una reserva</h2>
              <ol className="mt-6 space-y-4">
                {reservaPasos.map((p, i) => (
                  <li key={p.titulo} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background font-semibold">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold">{p.titulo}</p>
                      <p className="text-sm text-muted-foreground">{p.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-6 inline-block rounded-full bg-background px-4 py-2 text-sm font-semibold">
                Sin comisiones
              </p>
            </div>
            <div className="self-start rounded-[24px] bg-background p-6 shadow-cassette">
              <h3 className="text-xl">Los estados de una reserva</h3>
              <dl className="mt-4 divide-y divide-dotted">
                {estados.map(([e, d]) => (
                  <div key={e} className="py-3">
                    <dt className="font-semibold">{e}</dt>
                    <dd className="text-sm text-muted-foreground">{d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* 5. Qué alumnos hay */}
        <section className="page-width py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl md:text-4xl">Qué alumnos vas a encontrar</h2>
              <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
                Cada alumno tiene un perfil con su instrumento, su nivel real, sus gustos, su zona y
                cuándo puede tocar. Así sabes si encajáis antes de aceptar.
              </p>
            </div>
            <span className="text-xs font-semibold text-muted-foreground">EJEMPLOS FICTICIOS</span>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {demoAlumnos.slice(0, 3).map((a) => (
              <article key={a.id} className="rounded-[24px] bg-card p-6 shadow-cassette">
                <p className="font-display text-2xl">{a.nombre.split(" ")[0]}</p>
                <p className="text-sm text-muted-foreground">
                  {a.zona}, {a.ciudad}
                </p>
                <p className="mt-4 font-semibold">
                  {a.instrumentos.map((i) => `${i.nombre} · ${niveles[i.nivel]}`).join(", ")}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {a.estilos.map((e) => (
                    <span key={e} className="rounded-full bg-teacher-tint px-3 py-1 text-xs">
                      {e}
                    </span>
                  ))}
                </div>
                <dl className="mt-4 space-y-1 text-sm">
                  <div>
                    <dt className="inline font-semibold">Busca: </dt>
                    <dd className="inline text-muted-foreground">{a.busca.join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Quiere: </dt>
                    <dd className="inline text-muted-foreground">{a.objetivos.join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Puede: </dt>
                    <dd className="inline text-muted-foreground">
                      {a.disponibilidad
                        .map((d) => `${dias[d.dia]} por la ${franjas[d.franja]}`)
                        .join(", ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Presupuesto: </dt>
                    <dd className="inline text-muted-foreground">
                      hasta {a.presupuesto_mes} €/mes
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>

        {/* 6. Tus datos */}
        <section className="page-width border-t border-dotted py-14">
          <div className="grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-start">
            <div>
              <Lock className="h-6 w-6" aria-hidden="true" />
              <h2 className="mt-3 text-3xl md:text-4xl">Tus datos, a salvo</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Solo se muestra lo necesario para que te encuentren. El resto queda entre tú y el
                equipo.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[20px] bg-card p-5 shadow-cassette">
                <h3 className="text-xl">Se ve en tu ficha</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Nombre, ciudad y zona, precio, instrumentos y estilos, tu presentación y la
                  etiqueta «Verificada».
                </p>
              </div>
              <div className="rounded-[20px] bg-card p-5 shadow-cassette">
                <h3 className="text-xl">Nunca se muestra</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Tus datos fiscales, los documentos de verificación y tus datos de contacto
                  privados.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Preguntas frecuentes */}
        <section className="page-width border-t border-dotted py-14">
          <h2 className="text-3xl md:text-4xl">Preguntas frecuentes</h2>
          <Accordion type="single" collapsible className="mt-6 max-w-3xl">
            {preguntas.map((p) => (
              <AccordionItem key={p.q} value={p.q}>
                <AccordionTrigger className="text-left text-lg">{p.q}</AccordionTrigger>
                <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                  {p.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* 8. Llamada final */}
        <section className="bg-muted py-12">
          <div className="page-width flex flex-wrap items-center justify-between gap-6">
            <h2 className="max-w-xl text-3xl md:text-4xl">
              Crea tu ficha en unos minutos y empieza a recibir peticiones
            </h2>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="primary" size="lg">
                <Link to="/auth" search={{ rol: "profesor" }}>
                  Soy profe o escuela
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link to="/auth" search={{ rol: "local" }}>
                  Tengo un local
                  <ArrowUpRight />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
