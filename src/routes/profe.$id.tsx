import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BadgeCheck, MapPin } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { CassetteCard, tracks } from "@/components/Cassette";
import { PedirClaseForm } from "@/components/PedirClaseForm";
import { SpotifyPie } from "@/components/SpotifyPie";
import { Favorito } from "@/components/Favorito";
import { GaleriaPublica } from "@/components/Multimedia";
import { HorarioPublico } from "@/components/Horario";
import { profesQuery, precioHora, niveles, modalidades } from "@/lib/directory";
import { fichasDocentesEjemplo } from "@/lib/perfiles-ejemplo";
export const Route = createFileRoute("/profe/$id")({
  loader: async ({ context, params }) => {
    const rows = await context.queryClient.ensureQueryData(profesQuery);
    const p = rows.find((p) => p.id === params.id);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.nombre ?? "Profe"} · Clases de música — ¿tocamos?` },
      {
        name: "description",
        content: loaderData?.titular || "Conoce a tu próximo profe y pide tu primera clase.",
      },
      { property: "og:title", content: `${loaderData?.nombre ?? "Tu próximo profe"} — ¿tocamos?` },
      {
        property: "og:description",
        content:
          loaderData?.titular || "Aprende tocando y pide clase sin pagar hasta que la acepte.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfePage,
});
function ProfePage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(profesQuery);
  const p = data.find((x) => x.id === id);
  if (!p) return null;
  const track = p.esEscuela ? "escuelas" : "profes";
  const ejemplo = fichasDocentesEjemplo.find((f) => f.id === p.id);
  const datos = [
    { title: "Para quién", text: p.niveles.map((n) => niveles[n]).join(" · ") },
    { title: "Dónde", text: p.modalidades.map((m) => modalidades[m]).join(" · ") },
    { title: "Experiencia", text: p.anios > 0 ? `${p.anios} años enseñando` : "" },
    { title: "Precio", text: precioHora(p.precio) },
  ].filter((d) => d.text);
  return (
    <div>
      <SiteHeader />
      <main className="page-width py-10">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <CassetteCard
              track={track}
              label={p.esEscuela ? "Escuela de música" : "Profe particular"}
              price={precioHora(p.precio)}
            >
              <div className="flex items-center gap-5">
                <div
                  className={`flex h-20 w-20 shrink-0 items-center justify-center border-[3px] font-display text-4xl ${tracks[track].tint} ${tracks[track].ring} ${p.esEscuela ? "rounded-[20px]" : "rounded-full"}`}
                >
                  {p.nombre.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="break-words text-3xl md:text-4xl">{p.nombre}</h1>
                  <p className="mt-2 flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {[p.zona, p.ciudad].filter(Boolean).join(", ")}
                  </p>
                  {p.verificado && (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-venue-tint px-3 py-1 text-sm">
                      <BadgeCheck className="h-4 w-4" />
                      Verificada
                    </span>
                  )}
                </div>
                <Favorito
                  tipo={p.esEscuela ? "escuela" : "profe"}
                  id={p.id}
                  nombre={p.nombre}
                  className="ml-auto h-12 w-12"
                />
              </div>
              {p.titular && (
                <p className="cassette-quote mt-5 flex items-start text-lg font-medium">
                  {p.titular}
                </p>
              )}
            </CassetteCard>
            <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {datos.map((d) => (
                <div key={d.title} className="rounded-[18px] bg-card p-4 shadow-cassette">
                  <dt className="text-xs font-bold uppercase text-muted-foreground">{d.title}</dt>
                  <dd className="mt-1 text-lg font-semibold leading-snug">{d.text}</dd>
                </div>
              ))}
            </dl>
            <HorarioPublico ownerId={p.id} esEscuela={p.esEscuela} />
            <GaleriaPublica
              ownerId={p.id}
              titulo={p.esEscuela ? "Fotos y vídeos de la escuela" : "Fotos y vídeos de sus clases"}
            />
            {p.bio && (
              <section className="mt-10">
                <h2 className="text-2xl md:text-3xl">Cómo son sus clases</h2>
                <p className="mt-4 whitespace-pre-wrap text-lg leading-relaxed">{p.bio}</p>
              </section>
            )}
            {ejemplo && (
              <section className="mt-10 space-y-6">
                <div><h2 className="text-2xl">Metodología</h2><p className="mt-3 leading-relaxed">{ejemplo.docente.metodologia}</p></div>
                <div><h2 className="text-2xl">Trayectoria y formación</h2><p className="mt-3 leading-relaxed">{ejemplo.docente.experiencia}</p><p className="mt-2 leading-relaxed">{ejemplo.docente.formacion}</p></div>
                {ejemplo.escuela && <><div><h2 className="text-2xl">Programas</h2><ul className="mt-3 space-y-3">{ejemplo.escuela.programas.map((programa) => <li key={programa.nombre}><h3 className="text-lg">{programa.nombre}</h3><p>{programa.descripcion}</p><p className="text-sm text-muted-foreground">{programa.duracion} · {programa.precio}€/{programa.periodo_precio} · {programa.plazas} plazas</p></li>)}</ul></div><div><h2 className="text-2xl">Equipo</h2><ul className="mt-3 space-y-3">{ejemplo.escuela.equipo.map((persona) => <li key={persona.nombre}><h3 className="text-lg">{persona.nombre}</h3><p>{persona.especialidad} · {persona.bio}</p></li>)}</ul></div><div><h2 className="text-2xl">Instalaciones y servicios</h2><p className="mt-3">{ejemplo.escuela.detalles.instalaciones}</p><p className="mt-2">{ejemplo.escuela.detalles.servicios?.join(" · ")}</p><p className="mt-2 text-sm text-muted-foreground">{ejemplo.escuela.detalles.horario_atencion}</p></div></>}
              </section>
            )}
            <section className="mt-10 border-t border-dotted pt-8">
              <h2 className="text-2xl md:text-3xl">Qué enseña y qué escucha</h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {[...p.instrumentos, ...p.estilos].map((s) => (
                  <span key={s} className={`rounded-full px-4 py-2 text-sm ${tracks[track].tint}`}>
                    {s}
                  </span>
                ))}
              </div>
              <SpotifyPie artistas={p.artistas} playlists={p.playlists} />
            </section>
          </div>
          <aside className="lg:sticky lg:top-6">
            <PedirClaseForm id={p.id} nombre={p.nombre} precio={p.precio} escuela={p.esEscuela} />
            <div className="mt-4 rounded-[24px] bg-muted p-6">
              <h2 className="text-2xl">Cómo funciona</h2>
              <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">1. Pides la clase:</strong> eliges día, hora y
                  duración. Aún no pagas nada.
                </li>
                <li>
                  <strong className="text-foreground">
                    2. {p.esEscuela ? "La escuela" : "El profe"} acepta o rechaza
                  </strong>{" "}
                  tu petición. Lo verás en «Mis reservas».
                </li>
                <li>
                  <strong className="text-foreground">3. Pagas con tarjeta</strong> desde la web y
                  la clase queda confirmada. Sin comisiones ni recargos.
                </li>
              </ol>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
