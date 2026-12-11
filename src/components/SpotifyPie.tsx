import { ListMusic } from "lucide-react";
import type { Json } from "@/integrations/supabase/types";
import { cn } from "@/lib/utils";

type Selection = { spotify_id: string; nombre: string; imagen_url: string | null };
function selections(value: Json): Selection[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item) ||
      typeof item["spotify_id"] !== "string" ||
      typeof item["nombre"] !== "string"
    )
      return [];
    return [
      {
        spotify_id: item["spotify_id"],
        nombre: item["nombre"],
        imagen_url: typeof item["imagen_url"] === "string" ? item["imagen_url"] : null,
      },
    ];
  });
}

/** Colores para los artistas sin foto (perfiles de ejemplo), elegidos según el nombre. */
const fondos = ["bg-teacher", "bg-school", "bg-band", "bg-venue", "bg-coral/70"];
const fondo = (s: string) =>
  fondos[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % fondos.length];
const iniciales = (s: string) =>
  s
    .split(/\s+/)
    .filter((w) => /\w/.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

function SpotifyIcono({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm5.5 17.3a.75.75 0 0 1-1 .25c-2.85-1.74-6.43-2.13-10.65-1.17a.75.75 0 1 1-.33-1.46c4.62-1.06 8.58-.6 11.74 1.33.36.22.47.68.25 1.05Zm1.47-3.27a.94.94 0 0 1-1.29.31c-3.26-2-8.23-2.59-12.09-1.42a.94.94 0 1 1-.54-1.8c4.4-1.33 9.88-.68 13.6 1.6.44.27.58.85.31 1.3Zm.13-3.4C15.2 8.3 8.77 8.09 5.04 9.22a1.13 1.13 0 1 1-.65-2.16c4.28-1.3 11.4-1.05 15.89 1.62a1.13 1.13 0 0 1-1.16 1.94Z" />
    </svg>
  );
}

/**
 * Gustos musicales elegidos en Spotify, como pastillas con foto (estilo apps de citas).
 * `compacto` para las tarjetas del listado; sin él, para la ficha completa.
 */
export function SpotifyPie({
  artistas,
  playlists,
  compacto = false,
}: {
  artistas: Json;
  playlists: Json;
  compacto?: boolean;
}) {
  const a = selections(artistas),
    p = selections(playlists);
  if (!a.length && !p.length) return null;
  const max = compacto ? 4 : 8;
  const foto = compacto ? "h-9 w-9" : "h-12 w-12";
  const enlace = (kind: string, id: string) =>
    id.startsWith("demo-") ? undefined : `https://open.spotify.com/${kind}/${id}`;

  return (
    <section className="mt-6 border-t border-dotted pt-5">
      <h3 className="flex items-center gap-2 font-sans text-sm font-semibold">
        <SpotifyIcono className="h-5 w-5 text-[#1DB954]" />
        Su música en Spotify
      </h3>
      {a.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {a.slice(0, max).map((x) => {
            const href = enlace("artist", x.spotify_id);
            const Tag = href ? "a" : "span";
            return (
              <li key={x.spotify_id}>
                <Tag
                  {...(href ? { href, target: "_blank", rel: "noreferrer" } : {})}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full bg-muted p-1 pr-4 font-medium transition-colors",
                    compacto ? "text-sm" : "text-base",
                    href && "hover:bg-muted/70",
                  )}
                >
                  {x.imagen_url ? (
                    <img
                      src={x.imagen_url}
                      alt=""
                      loading="lazy"
                      className={cn(foto, "rounded-full object-cover")}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className={cn(
                        foto,
                        fondo(x.nombre),
                        "flex items-center justify-center rounded-full text-xs font-bold",
                      )}
                    >
                      {iniciales(x.nombre)}
                    </span>
                  )}
                  {x.nombre}
                </Tag>
              </li>
            );
          })}
          {a.length > max && (
            <li className="self-center text-sm text-muted-foreground">+{a.length - max}</li>
          )}
        </ul>
      )}
      {p.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {p.slice(0, compacto ? 2 : 4).map((x) => {
            const href = enlace("playlist", x.spotify_id);
            const Tag = href ? "a" : "span";
            return (
              <li key={x.spotify_id}>
                <Tag
                  {...(href ? { href, target: "_blank", rel: "noreferrer" } : {})}
                  className="inline-flex items-center gap-2 rounded-[12px] border border-border p-1 pr-4 text-sm font-medium"
                >
                  {x.imagen_url ? (
                    <img
                      src={x.imagen_url}
                      alt=""
                      loading="lazy"
                      className="h-8 w-8 rounded-[8px] object-cover"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#1DB954]/15">
                      <ListMusic className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                  {x.nombre}
                </Tag>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
