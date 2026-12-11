/**
 * Fotos y vídeos de profes, escuelas y locales · SIMULACIÓN para el prototipo.
 *
 * La base de datos solo tiene un almacén privado (verificaciones). Mientras no exista uno
 * público, los archivos se guardan en el navegador (IndexedDB) y solo se ven en él.
 * Los vídeos también se pueden añadir con un enlace de YouTube o Vimeo.
 */
import { useEffect, useState } from "react";
import ejemploClase from "@/assets/hero-jam.jpg";

export type Categoria = "presentacion" | "clases" | "espacio" | "actuaciones" | "otro";

/** Qué es cada archivo. Los locales hablan de salas en vez de aula. */
export const CATEGORIAS: {
  id: Categoria;
  texto: string;
  textoLocal: string;
  soloVideo?: boolean;
}[] = [
  {
    id: "presentacion",
    texto: "Vídeo de presentación",
    textoLocal: "Vídeo de presentación",
    soloVideo: true,
  },
  { id: "clases", texto: "Mis clases", textoLocal: "Ensayos en el local" },
  { id: "espacio", texto: "Aula e instrumentos", textoLocal: "Salas y equipo" },
  { id: "actuaciones", texto: "Actuaciones y conciertos", textoLocal: "Jams y conciertos" },
  { id: "otro", texto: "Otro", textoLocal: "Otro" },
];

export function textoCategoria(c: Categoria | undefined, esLocal = false) {
  const x = CATEGORIAS.find((k) => k.id === (c ?? "clases"));
  return x ? (esLocal ? x.textoLocal : x.texto) : "";
}

export type Medio = {
  id: string;
  ownerId: string;
  tipo: "foto" | "video";
  titulo: string;
  categoria?: Categoria;
  /** Vídeo de presentación: se muestra el primero y en grande. */
  presentacion: boolean;
  /** Enlace a YouTube o Vimeo ya convertido a la dirección para incrustar. */
  embed?: string;
  archivo?: Blob;
  creado: string;
  /** Contenido de ejemplo incluido en el prototipo (no se puede borrar). */
  ejemplo?: boolean;
  /** Dirección para mostrarlo (se calcula al leer). */
  url?: string;
};

export const LIMITE_FOTO_MB = 10;
export const LIMITE_VIDEO_MB = 100;

const EJEMPLOS: Record<string, Omit<Medio, "ownerId">[]> = {
  "demo-profe-lucia": [
    {
      id: "ej-lucia-1",
      tipo: "foto",
      titulo: "Ensayo con alumnos del grupo de los jueves",
      categoria: "clases",
      presentacion: false,
      creado: "2026-11-20T10:00:00.000Z",
      ejemplo: true,
      url: ejemploClase,
    },
  ],
  "demo-escuela-garaje": [
    {
      id: "ej-garaje-1",
      tipo: "foto",
      titulo: "Combo de rock en la sala grande",
      categoria: "clases",
      presentacion: false,
      creado: "2026-11-20T10:00:00.000Z",
      ejemplo: true,
      url: ejemploClase,
    },
  ],
  "demo-local-sotano": [
    {
      id: "ej-sotano-1",
      tipo: "foto",
      titulo: "Sala A, con batería completa",
      categoria: "espacio",
      presentacion: false,
      creado: "2026-11-20T10:00:00.000Z",
      ejemplo: true,
      url: ejemploClase,
    },
  ],
};

// ---------- IndexedDB mínima ----------
const DB = "tocamos-multimedia";
const STORE = "medios";
const EVENTO = "tocamos:multimedia-cambio";

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const s = req.result.createObjectStore(STORE, { keyPath: "id" });
      s.createIndex("ownerId", "ownerId");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function tx<T>(modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await abrir();
  return new Promise<T>((resolve, reject) => {
    const r = f(db.transaction(STORE, modo).objectStore(STORE));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function listar(ownerId: string): Promise<Medio[]> {
  const guardados = await tx<Medio[]>("readonly", (s) => s.index("ownerId").getAll(ownerId)).catch(
    () => [] as Medio[],
  );
  const ejemplos = (EJEMPLOS[ownerId] ?? []).map((m) => ({ ...m, ownerId }));
  return [...guardados, ...ejemplos].sort(
    (a, b) => Number(b.presentacion) - Number(a.presentacion) || b.creado.localeCompare(a.creado),
  );
}

/** Fotos y vídeos de un perfil, con la presentación primero. */
export function useMedios(ownerId: string | null | undefined) {
  const [medios, setMedios] = useState<Medio[]>([]);
  useEffect(() => {
    if (!ownerId) return;
    let vivas: string[] = [];
    let cancelado = false;
    const cargar = async () => {
      const lista = await listar(ownerId);
      if (cancelado) return;
      vivas.forEach((u) => URL.revokeObjectURL(u));
      vivas = [];
      setMedios(
        lista.map((m) => {
          if (!m.archivo) return m;
          const url = URL.createObjectURL(m.archivo);
          vivas.push(url);
          return { ...m, url };
        }),
      );
    };
    void cargar();
    window.addEventListener(EVENTO, cargar);
    return () => {
      cancelado = true;
      window.removeEventListener(EVENTO, cargar);
      vivas.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [ownerId]);
  return ownerId ? medios : [];
}

const avisar = () => window.dispatchEvent(new Event(EVENTO));

export async function guardarMedio(m: Omit<Medio, "id" | "creado" | "url">) {
  const nuevo: Medio = {
    ...m,
    id: `medio-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    creado: new Date().toISOString(),
  };
  if (nuevo.presentacion) await quitarPresentacion(m.ownerId);
  await tx("readwrite", (s) => s.put(nuevo));
  avisar();
}

async function quitarPresentacion(ownerId: string) {
  const lista = await tx<Medio[]>("readonly", (s) => s.index("ownerId").getAll(ownerId));
  for (const m of lista.filter((x) => x.presentacion))
    await tx("readwrite", (s) =>
      s.put({
        ...m,
        presentacion: false,
        categoria: m.categoria === "presentacion" ? "otro" : m.categoria,
      }),
    );
}

export async function marcarPresentacion(m: Medio) {
  await quitarPresentacion(m.ownerId);
  const { url: _url, ...resto } = m;
  await tx("readwrite", (s) => s.put({ ...resto, presentacion: true, categoria: "presentacion" }));
  avisar();
}

export async function borrarMedio(id: string) {
  await tx("readwrite", (s) => s.delete(id));
  avisar();
}

/** Convierte un enlace de YouTube o Vimeo en la dirección para incrustarlo, o null. */
export function enlaceVideo(texto: string): string | null {
  let u: URL;
  try {
    u = new URL(texto.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^www\.|^m\./, "");
  let id: string | null = null;
  if (host === "youtube.com") {
    id =
      u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})/)?.[1] ?? null;
  } else if (host === "youtu.be") {
    id = u.pathname.slice(1, 12);
  }
  if (id && /^[\w-]{11}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
  if (host === "vimeo.com") {
    const v = u.pathname.match(/^\/(\d+)/)?.[1];
    if (v) return `https://player.vimeo.com/video/${v}`;
  }
  return null;
}
