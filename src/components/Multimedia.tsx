import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useCuenta } from "@/lib/cuenta";
import { toast } from "sonner";
import { Camera, Film, ImagePlus, Link2, Play, Plus, Star, Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CATEGORIAS,
  LIMITE_FOTO_MB,
  LIMITE_VIDEO_MB,
  borrarMedio,
  enlaceVideo,
  guardarMedio,
  marcarPresentacion,
  textoCategoria,
  type Categoria,
  useMedios,
  type Medio,
} from "@/lib/multimedia";
import { cn } from "@/lib/utils";

function Reproductor({ m, className }: { m: Medio; className?: string }) {
  if (m.embed)
    return (
      <iframe
        src={m.embed}
        title={m.titulo}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        className={cn("aspect-video w-full rounded-[18px] bg-foreground", className)}
      />
    );
  return (
    <video
      src={m.url}
      controls
      preload="metadata"
      className={cn("aspect-video w-full rounded-[18px] bg-foreground object-contain", className)}
    >
      <track kind="captions" />
    </video>
  );
}

/** Vídeo de presentación y galería de clases en la ficha pública. */
export function GaleriaPublica({
  ownerId,
  titulo = "Así son sus clases",
  compacto = false,
  esLocal = false,
}: {
  ownerId: string;
  titulo?: string;
  compacto?: boolean;
  esLocal?: boolean;
}) {
  const medios = useMedios(ownerId);
  const { data: cuenta } = useCuenta();
  const propio = cuenta?.id === ownerId;
  const [abierta, setAbierta] = useState<Medio | null>(null);
  if (!medios.length && !propio) return null;
  const anadir = propio && (
    <Button asChild variant="secondary" size="sm">
      <Link to="/mi-espacio" search={{ seccion: "multimedia" }}>
        <Plus /> Añadir fotos o vídeos
      </Link>
    </Button>
  );
  const presentacion = medios.find((m) => m.presentacion && m.tipo === "video");
  const resto = medios.filter((m) => m !== presentacion);
  return (
    <section className={compacto ? "mb-5" : "mt-10 border-t border-dotted pt-8"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {compacto ? (
          <h3 className="font-sans text-sm font-semibold">{titulo}</h3>
        ) : (
          <h2 className="text-2xl md:text-3xl">{titulo}</h2>
        )}
        {anadir}
      </div>
      {propio && !medios.length && (
        <p className="mt-3 text-muted-foreground">
          Tu ficha aún no tiene fotos ni vídeos. Añade un vídeo de presentación y fotos de tus
          clases: es lo que más ayuda a que te elijan.
        </p>
      )}
      {presentacion && (
        <figure className="mt-5">
          <Reproductor m={presentacion} />
          <figcaption className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Star className="h-4 w-4 text-primary" aria-hidden="true" />
            Vídeo de presentación · {presentacion.titulo}
          </figcaption>
        </figure>
      )}
      {resto.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
          {resto.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => setAbierta(m)}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Ver ${m.tipo === "foto" ? "foto" : "vídeo"}: ${m.titulo}`}
              >
                {m.tipo === "foto" ? (
                  <img
                    src={m.url}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                ) : m.embed ? (
                  <span className="flex h-full w-full items-center justify-center bg-foreground text-background">
                    <Video className="h-8 w-8" aria-hidden="true" />
                  </span>
                ) : (
                  <video
                    src={m.url}
                    muted
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                )}
                {m.tipo === "video" && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background/90">
                      <Play className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </span>
                )}
              </button>
              <p className="mt-1.5 text-xs font-semibold uppercase text-muted-foreground">
                {textoCategoria(m.categoria, esLocal)}
              </p>
              <p className="line-clamp-2 text-sm">{m.titulo}</p>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!abierta} onOpenChange={(o) => !o && setAbierta(null)}>
        <DialogContent className="max-w-3xl">
          <DialogTitle>{abierta?.titulo}</DialogTitle>
          {abierta &&
            (abierta.tipo === "foto" ? (
              <img src={abierta.url} alt={abierta.titulo} className="w-full rounded-[18px]" />
            ) : (
              <Reproductor m={abierta} />
            ))}
        </DialogContent>
      </Dialog>
    </section>
  );
}

type Modo = "foto" | "video" | "enlace";

/** Subir, ordenar y borrar fotos y vídeos desde «Mi espacio». */
export function EditorMultimedia({ ownerId, esLocal }: { ownerId: string; esLocal: boolean }) {
  const medios = useMedios(ownerId);
  const input = useRef<HTMLInputElement>(null);
  const [modo, setModo] = useState<Modo>("foto");
  const [categoria, setCategoria] = useState<Categoria>("clases");
  const [titulo, setTitulo] = useState("");
  const [enlace, setEnlace] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const hayPresentacion = medios.some((m) => m.presentacion);
  const categorias = CATEGORIAS.filter((c) => modo !== "foto" || !c.soloVideo);

  function cambiarModo(m: Modo) {
    setModo(m);
    if (m === "foto" && categoria === "presentacion") setCategoria("clases");
  }

  function limpiar() {
    setTitulo("");
    setEnlace("");
    if (input.current) input.current.value = "";
  }

  async function subir(files: FileList | null) {
    if (!files?.length) return;
    setSubiendo(true);
    let ok = 0;
    try {
      for (const file of Array.from(files)) {
        const esVideo = file.type.startsWith("video/");
        if (modo === "foto" ? !file.type.startsWith("image/") : !esVideo) {
          toast.error(`${file.name} no es ${modo === "foto" ? "una foto" : "un vídeo"}`);
          continue;
        }
        const limite = esVideo ? LIMITE_VIDEO_MB : LIMITE_FOTO_MB;
        if (file.size > limite * 1024 * 1024) {
          toast.error(`${file.name} pesa más de ${limite} MB`);
          continue;
        }
        await guardarMedio({
          ownerId,
          tipo: esVideo ? "video" : "foto",
          titulo: titulo.trim() || file.name.replace(/\.[^.]+$/, ""),
          categoria,
          presentacion: esVideo && categoria === "presentacion",
          archivo: file,
        });
        ok++;
      }
      if (ok) toast.success(ok === 1 ? "Añadido a tu ficha" : `${ok} archivos añadidos a tu ficha`);
      limpiar();
    } catch {
      toast.error("No se pudo guardar el archivo en este navegador");
    } finally {
      setSubiendo(false);
    }
  }

  async function anadirEnlace(e: React.FormEvent) {
    e.preventDefault();
    const embed = enlaceVideo(enlace);
    if (!embed) return void toast.error("Pega un enlace de YouTube o Vimeo");
    await guardarMedio({
      ownerId,
      tipo: "video",
      titulo: titulo.trim() || textoCategoria(categoria, esLocal),
      categoria,
      presentacion: categoria === "presentacion",
      embed,
    });
    toast.success("Vídeo añadido a tu ficha");
    limpiar();
  }

  const MODOS: { id: Modo; texto: string; icono: typeof Camera }[] = [
    { id: "foto", texto: "Foto", icono: Camera },
    { id: "video", texto: "Vídeo (archivo)", icono: Film },
    { id: "enlace", texto: "Vídeo (YouTube o Vimeo)", icono: Link2 },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-[24px] bg-card p-6 shadow-cassette">
        <h3 className="flex items-center gap-2 text-2xl">
          <Plus className="h-6 w-6" aria-hidden="true" /> Añadir a tu ficha
        </h3>
        <p className="mt-2 text-muted-foreground">
          {esLocal
            ? "Enseña tus salas, el equipo y cómo son tus jams o conciertos. Puedes añadir todo lo que quieras."
            : "Un vídeo de presentación corto y fotos o clips de tus clases ayudan a que te elijan. Puedes añadir todo lo que quieras."}
        </p>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold">1. ¿Qué vas a añadir?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {MODOS.map((m) => {
              const Icon = m.icono;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={modo === m.id}
                  onClick={() => cambiarModo(m.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-[16px] border-2 px-4 py-3 text-left font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    modo === m.id
                      ? "border-foreground bg-secondary"
                      : "border-border hover:border-foreground",
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {m.texto}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold">2. ¿Qué es?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {categorias.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={categoria === c.id}
                onClick={() => setCategoria(c.id)}
                className={cn(
                  "rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  categoria === c.id
                    ? "border-foreground bg-foreground text-background"
                    : "border-border hover:border-foreground",
                )}
              >
                {esLocal ? c.textoLocal : c.texto}
              </button>
            ))}
          </div>
          {categoria === "presentacion" && (
            <p className="mt-2 text-sm text-muted-foreground">
              Sale el primero y en grande en tu ficha. Solo hay uno: si ya tenías otro, este lo
              sustituye como presentación (el anterior se queda en la galería).
            </p>
          )}
        </fieldset>

        <div className="mt-6">
          <Label htmlFor="medio-titulo" className="text-sm font-semibold">
            3. Título o descripción (opcional)
          </Label>
          <Input
            id="medio-titulo"
            maxLength={120}
            placeholder={
              esLocal ? "Ej.: Sala A con batería completa" : "Ej.: Clase de grupo de los jueves"
            }
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className="mt-2"
          />
        </div>

        <div className="mt-6 border-t border-dotted pt-5">
          {modo === "enlace" ? (
            <form onSubmit={anadirEnlace} className="flex flex-wrap items-end gap-3">
              <div className="min-w-[240px] flex-1">
                <Label htmlFor="medio-enlace" className="text-sm font-semibold">
                  4. Enlace del vídeo
                </Label>
                <Input
                  id="medio-enlace"
                  type="url"
                  inputMode="url"
                  placeholder="https://www.youtube.com/watch?v=…"
                  value={enlace}
                  onChange={(e) => setEnlace(e.target.value)}
                  className="mt-2"
                />
              </div>
              <Button type="submit" variant="primary" disabled={!enlace.trim()}>
                <Link2 /> Añadir vídeo
              </Button>
            </form>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={input}
                type="file"
                accept={modo === "foto" ? "image/*" : "video/*"}
                multiple={modo === "foto"}
                className="sr-only"
                id="medio-archivo"
                onChange={(e) => void subir(e.target.files)}
              />
              <Button
                type="button"
                variant="primary"
                disabled={subiendo}
                onClick={() => input.current?.click()}
              >
                <ImagePlus />{" "}
                {subiendo ? "Guardando…" : modo === "foto" ? "4. Elegir fotos" : "4. Elegir vídeo"}
              </Button>
              <span className="text-sm text-muted-foreground">
                {modo === "foto"
                  ? `Puedes elegir varias a la vez · hasta ${LIMITE_FOTO_MB} MB cada una`
                  : `Hasta ${LIMITE_VIDEO_MB} MB · para vídeos largos usa un enlace de YouTube`}
              </span>
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            No subas imágenes de menores ni de personas que no hayan dado permiso.
          </p>
        </div>
      </div>

      <div>
        <h3 className="text-2xl">En tu ficha ({medios.length})</h3>
        {!hayPresentacion && (
          <p className="mt-2 text-sm text-muted-foreground">
            Aún no tienes vídeo de presentación: es lo primero que verán en tu ficha.
          </p>
        )}
        {medios.length === 0 ? (
          <p className="mt-4 rounded-[20px] bg-muted p-6 text-muted-foreground">
            Todavía no has subido nada.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {medios.map((m) => (
              <li key={m.id} className="overflow-hidden rounded-[20px] bg-card shadow-cassette">
                <div className="relative aspect-video bg-muted">
                  {m.tipo === "foto" ? (
                    <img src={m.url} alt="" className="h-full w-full object-cover" />
                  ) : m.embed ? (
                    <iframe
                      src={m.embed}
                      title={m.titulo}
                      loading="lazy"
                      className="h-full w-full"
                    />
                  ) : (
                    <video
                      src={m.url}
                      controls
                      preload="metadata"
                      className="h-full w-full bg-foreground"
                    >
                      <track kind="captions" />
                    </video>
                  )}
                  <span
                    className={cn(
                      "absolute left-2 top-2 flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      m.presentacion
                        ? "bg-primary text-primary-foreground"
                        : "bg-background/90 text-foreground",
                    )}
                  >
                    {m.tipo === "foto" ? (
                      <Camera className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Video className="h-3 w-3" aria-hidden="true" />
                    )}
                    {textoCategoria(m.categoria, esLocal)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <p className="min-w-0 truncate text-sm font-semibold">
                    {m.titulo}
                    {m.ejemplo && (
                      <span className="block font-normal text-muted-foreground">De ejemplo</span>
                    )}
                  </p>
                  {!m.ejemplo && (
                    <div className="flex shrink-0 gap-1">
                      {m.tipo === "video" && !m.presentacion && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Usar como vídeo de presentación"
                          title="Usar como vídeo de presentación"
                          onClick={() => void marcarPresentacion(m)}
                        >
                          <Star />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Borrar ${m.titulo}`}
                        title="Borrar"
                        onClick={() => {
                          if (window.confirm("¿Quitar este archivo de tu ficha?"))
                            void borrarMedio(m.id);
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        En el prototipo los archivos se guardan solo en este navegador: los verás en tu ficha desde
        aquí, pero no desde otro ordenador.
      </p>
    </div>
  );
}
