import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, BadgeCheck, CalendarClock, MapPin, Music2, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Bienvenida } from "@/components/Bienvenida";
import { CassetteLogo, CassetteStripes, TrackCode } from "@/components/Cassette";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import hero from "@/assets/hero-jam.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "¿tocamos? — Encuentra profe y banda para empezar a tocar" },
      {
        name: "description",
        content:
          "Para gente que empieza a tocar: profes que enseñan tocando, músicos de tu nivel para montar banda y locales donde ensayar y tocar cerca de ti.",
      },
      { property: "og:title", content: "¿tocamos? · Tu primera canción empieza aquí" },
      {
        property: "og:description",
        content: "Encuentra un profe que enseña tocando y gente con quien montar tu primera banda.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const pasos = [
  {
    titulo: "Crea tu perfil de músico",
    texto:
      "Tu instrumento, tu nivel real, los estilos que te gustan (o tus artistas de Spotify), tu zona y cuándo puedes tocar.",
  },
  {
    titulo: "Aprende con un profe",
    texto:
      "Elige un profe o escuela que enseña con canciones de verdad desde el primer día y pídele una clase.",
  },
  {
    titulo: "Encuentra tu banda",
    texto:
      "Únete a una banda que busca lo que tú tocas o crea la tuya. Si os aceptáis, os pasamos el contacto.",
  },
  {
    titulo: "Ensaya y estrénate",
    texto: "Busca locales de ensayo por horas y salas con jams y open mics para tu primer bolo.",
  },
];

const preguntas = [
  {
    q: "¿Necesito saber solfeo o teoría musical?",
    a: "No. Aquí se aprende tocando: canciones, ritmo y oído desde la primera clase. La teoría llega sola, cuando te hace falta.",
  },
  {
    q: "¿Para qué nivel es?",
    a: "Para quien empieza desde cero y para quien ya toca un poco y quiere dar el salto a tocar con otras personas.",
  },
  {
    q: "¿Cómo sé que un profe es de fiar?",
    a: "El equipo revisa a profes y escuelas. Los que han pasado la revisión llevan la etiqueta «Verificada» en su ficha.",
  },
  {
    q: "¿Y si no conozco a nadie para montar una banda?",
    a: "Para eso estamos. En Explorar → Bandas ves las bandas que buscan músicos, con su estilo, nivel, zona y horarios. Pide unirte o crea tu propia banda: cuando ambas partes aceptáis, os pasamos el contacto.",
  },
];

function Index() {
  const [instrumento, setInstrumento] = useState(""),
    [donde, setDonde] = useState("");
  const navigate = Route.useNavigate();
  return (
    <div>
      <SiteHeader />
      <Bienvenida />
      <main>
        {/* 1. Qué es y para quién */}
        <section className="page-width pt-6 md:pt-14">
          <div className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="handwritten">¿empiezas a tocar?</p>
              <h1 className="mt-3 md:mt-5 text-[34px] leading-[1.12] md:text-[40px] lg:text-[52px]">
                Encuentra un profe que enseña tocando
                <span className="text-primary"> y gente con quien montar tu primera banda.</span>
              </h1>
              <p className="mt-4 md:mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
                Sin teoría aburrida: clases con canciones de verdad, músicos de tu nivel y sitios
                donde ensayar y tocar cerca de ti.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild variant="primary" size="lg">
                  <Link to="/auth" search={{ rol: "alumno" }}>
                    Crea tu perfil de músico
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link to="/explorar" search={{ pista: "profes", instrumento: "", donde: "" }}>
                    Ver profes cerca
                    <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative mb-3">
              <img
                src={hero}
                alt="Músicos amateurs tocando juntos en un local de ensayo"
                width={1536}
                height={1024}
                className="aspect-[16/9] md:aspect-[4/3] w-full rounded-[32px] object-cover"
              />
              <div className="absolute -bottom-4 right-4 w-48 rotate-6 overflow-hidden rounded-[16px] bg-background shadow-cassette md:right-6">
                <div className="flex items-center justify-between px-4 py-2">
                  <CassetteLogo className="h-7 w-10" />
                  <span className="text-xs font-semibold">VOL. 01</span>
                </div>
                <CassetteStripes />
                <p className="px-4 py-3 font-display text-base">para empezar a tocar ♪</p>
              </div>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/explorar", search: { pista: "profes", instrumento, donde } });
            }}
            className="mt-8 md:mt-10 flex flex-col gap-5 rounded-[28px] bg-card p-5 shadow-cassette md:flex-row md:items-center md:rounded-full md:px-8"
          >
            <div className="flex-1">
              <Label
                htmlFor="home-instrument"
                className="flex items-center gap-2 text-xs font-semibold"
              >
                <Music2 className="h-4 w-4" />
                Qué quieres tocar
              </Label>
              <Input
                id="home-instrument"
                placeholder="Guitarra, batería, voz…"
                value={instrumento}
                onChange={(e) => setInstrumento(e.target.value)}
                className="mt-1 h-10 rounded-none border-0 bg-transparent px-0 shadow-none"
              />
            </div>
            <div className="flex-1 md:border-l md:border-dotted md:pl-8">
              <Label htmlFor="home-city" className="flex items-center gap-2 text-xs font-semibold">
                <MapPin className="h-4 w-4" />
                Dónde
              </Label>
              <Input
                id="home-city"
                placeholder="Tu ciudad o barrio"
                value={donde}
                onChange={(e) => setDonde(e.target.value)}
                className="mt-1 h-10 rounded-none border-0 bg-transparent px-0 shadow-none"
              />
            </div>
            <Button variant="primary" type="submit" size="lg">
              Buscar profe
            </Button>
          </form>
        </section>

        {/* 2. Cómo funciona */}
        <section id="como-funciona" className="scroll-mt-6 page-width py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl md:text-4xl">Cómo funciona</h2>
              <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
                Un solo perfil te acompaña desde tu primera clase hasta tu primer concierto.
              </p>
            </div>
            <Button asChild variant="secondary">
              <Link to="/como-funciona">Ver cómo funciona en detalle →</Link>
            </Button>
          </div>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pasos.map((p, i) => (
              <li key={p.titulo} className="rounded-[24px] bg-card p-6 shadow-cassette">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-4xl text-primary">0{i + 1}</span>
                </div>
                <h3 className="mt-3 text-xl">{p.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 3. Bandas */}
        <section id="bandas" className="scroll-mt-6 bg-band-tint py-14">
          <div className="page-width grid items-center gap-10 md:grid-cols-[1fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-xs font-bold">
                <Sparkles className="h-4 w-4" />
                SIN PAGOS · CONTACTO DIRECTO
              </span>
              <h2 className="mt-4 text-3xl md:text-4xl">Encuentra tu banda</h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed">
                Cuando empiezas, no conoces a nadie con quien tocar. Aquí ves bandas que buscan
                justo lo que tú tocas, o creas la tuya y encuentras a tu gente.
              </p>
              <ul className="mt-5 space-y-2 text-muted-foreground">
                <li>· Mismo nivel real, para que nadie se aburra ni se agobie.</li>
                <li>· Gustos musicales parecidos.</li>
                <li>· Zona y horarios compatibles para poder ensayar.</li>
              </ul>
              <p className="mt-5 max-w-lg text-sm text-muted-foreground">
                Pides unirte, la banda acepta y se abre un chat entre vosotros para quedar.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild variant="primary" size="lg">
                  <Link to="/explorar" search={{ pista: "bandas", instrumento: "", donde: "" }}>
                    Ver bandas
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link to="/crear-banda">Crear mi banda</Link>
                </Button>
              </div>
            </div>
            <div className="mx-auto w-full max-w-md rotate-[-2deg] overflow-hidden rounded-[24px] bg-card shadow-cassette">
              <div className="flex items-center justify-between bg-band px-6 py-3">
                <span className="text-xs font-bold uppercase">Ejemplo de búsqueda</span>
                <CassetteLogo className="h-7 w-10" />
              </div>
              <CassetteStripes />
              <div className="p-6">
                <p className="font-display text-2xl">Busco batería 🥁</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    "Nivel intermedio",
                    "Rock de los 2000",
                    "Madrid sur",
                    "Martes por la tarde",
                  ].map((t) => (
                    <span key={t} className="rounded-full bg-band-tint px-3 py-1 text-xs">
                      {t}
                    </span>
                  ))}
                </div>
                <p className="handwritten mt-5 text-xl">3 músicos encajan contigo ♪</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Profes de confianza */}
        <section className="page-width py-14">
          <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-center">
            <div>
              <h2 className="text-3xl md:text-4xl">Aprende con profes de confianza</h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground">
                Profes particulares y escuelas que enseñan tocando, no a base de teoría. Tú
                encuentras un sitio divertido y fiable; ellos, alumnos con ganas.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[24px] bg-teacher-tint p-6">
                <BadgeCheck className="h-6 w-6" />
                <h3 className="mt-3 text-xl">Revisados por el equipo</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Los profes y escuelas verificados llevan la etiqueta «Verificada» en su ficha.
                </p>
              </div>
              <div className="rounded-[24px] bg-school-tint p-6">
                <CalendarClock className="h-6 w-6" />
                <h3 className="mt-3 text-xl">Pide clase en un momento</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Mira su ficha, elige y pide tu clase desde la web.
                </p>
              </div>
              {(
                [
                  { track: "profes", label: "Profes particulares" },
                  { track: "escuelas", label: "Escuelas" },
                ] as const
              ).map((x) => (
                <Button
                  key={x.track}
                  asChild
                  variant="ghost"
                  className="flex min-h-16 w-full justify-start rounded-[16px] bg-card px-3 text-base shadow-cassette"
                >
                  <Link to="/explorar" search={{ pista: x.track, instrumento: "", donde: "" }}>
                    <TrackCode track={x.track} />
                    {x.label}
                    <ArrowUpRight className="ml-auto" />
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Locales */}
        <section className="page-width border-t border-dotted py-14">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-4xl">Y cuando tengáis setlist…</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                Encuentra locales de ensayo con precio por hora y salas o bares con jams, open mics
                y conciertos para bandas que empiezan.
              </p>
            </div>
            <Button asChild variant="secondary" size="lg">
              <Link to="/explorar" search={{ pista: "locales", instrumento: "", donde: "" }}>
                Ver el mapa de locales
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </section>

        {/* 6. Preguntas frecuentes */}
        <section id="preguntas" className="scroll-mt-6 page-width border-t border-dotted py-14">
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

        {/* 7. Para profes, escuelas y locales */}
        <section className="bg-muted py-12">
          <div className="page-width">
            <h2 className="text-3xl md:text-4xl">¿Enseñas música o tienes un local?</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Link
                to="/para-profes"
                className="flex items-center gap-4 rounded-[24px] bg-background p-6 shadow-cassette transition-shadow hover:shadow-elevated"
              >
                <TrackCode track="profes" />
                <div>
                  <h3 className="text-xl">Profes y escuelas</h3>
                  <p className="text-sm text-muted-foreground">Consigue alumnos sin buscarlos.</p>
                </div>
                <ArrowUpRight className="ml-auto h-5 w-5 shrink-0" />
              </Link>
              <Link
                to="/para-profes"
                className="flex items-center gap-4 rounded-[24px] bg-background p-6 shadow-cassette transition-shadow hover:shadow-elevated"
              >
                <TrackCode track="locales" />
                <div>
                  <h3 className="text-xl">Locales y salas</h3>
                  <p className="text-sm text-muted-foreground">
                    Llena tus horas de ensayo y tus fechas.
                  </p>
                </div>
                <ArrowUpRight className="ml-auto h-5 w-5 shrink-0" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
