/**
 * Horarios de profes y escuelas · SIMULACIÓN para el prototipo (se guarda en el navegador).
 *
 * Dos formas, combinables:
 * - Horario abierto: franjas de la semana en que acepta clases (el alumno propone día y hora).
 * - Clases fijas: día, hora, duración y plazas (grupos de escuela, clases semanales…).
 */
import { useSyncExternalStore } from "react";
import { DIAS, type Dia, type Franja } from "@/lib/bandas";

export type ClaseFija = {
  id: string;
  titulo: string;
  dia: Dia;
  hora: string; // "18:00"
  duracion: number; // horas
  plazas: number;
  ocupadas: number;
};

export type Horario = {
  abierto: { dia: Dia; franja: Franja }[];
  fijas: ClaseFija[];
  nota: string;
};

export const ORDEN_DIAS = Object.keys(DIAS) as Dia[];
export const ORDEN_FRANJAS: Franja[] = ["manana", "tarde", "noche"];
export const FRANJA_HORAS: Record<Franja, { texto: string; desde: string; hasta: string }> = {
  manana: { texto: "Mañana", desde: "10:00", hasta: "14:00" },
  tarde: { texto: "Tarde", desde: "16:00", hasta: "20:00" },
  noche: { texto: "Noche", desde: "20:00", hasta: "22:00" },
};

const VACIO: Horario = { abierto: [], fijas: [], nota: "" };

const SEMILLAS: Record<string, Horario> = {
  "demo-profe-lucia": {
    abierto: [
      { dia: "lunes", franja: "tarde" },
      { dia: "martes", franja: "tarde" },
      { dia: "jueves", franja: "tarde" },
      { dia: "jueves", franja: "noche" },
      { dia: "sabado", franja: "manana" },
    ],
    fijas: [
      {
        id: "fija-lucia-1",
        titulo: "Guitarra en grupo · empezar de cero",
        dia: "miercoles",
        hora: "19:00",
        duracion: 1.5,
        plazas: 4,
        ocupadas: 3,
      },
    ],
    nota: "Online me adapto más: escríbeme si ninguna franja te encaja.",
  },
  "demo-escuela-garaje": {
    abierto: [
      { dia: "lunes", franja: "manana" },
      { dia: "viernes", franja: "tarde" },
    ],
    fijas: [
      {
        id: "fija-garaje-1",
        titulo: "Batería iniciación",
        dia: "martes",
        hora: "18:00",
        duracion: 1,
        plazas: 6,
        ocupadas: 4,
      },
      {
        id: "fija-garaje-2",
        titulo: "Combo de rock (banda de alumnos)",
        dia: "jueves",
        hora: "19:30",
        duracion: 2,
        plazas: 6,
        ocupadas: 4,
      },
      {
        id: "fija-garaje-3",
        titulo: "Canto moderno",
        dia: "sabado",
        hora: "11:00",
        duracion: 1,
        plazas: 8,
        ocupadas: 8,
      },
    ],
    nota: "Las clases sueltas (horario abierto) son individuales. Primera clase de prueba gratis.",
  },
};

/** Horario de ejemplo estable para los demás perfiles demo, para que ninguna ficha salga vacía. */
function semillaGenerica(id: string): Horario {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const abierto = ORDEN_DIAS.flatMap((dia, i) =>
    ORDEN_FRANJAS.filter((_, j) => (h >> (i * 3 + j)) % 4 === 0).map((franja) => ({ dia, franja })),
  );
  return {
    abierto: abierto.length ? abierto : [{ dia: "martes", franja: "tarde" }],
    fijas: [],
    nota: "",
  };
}

const clave = (id: string) => `tocamos:horario:${id}`;
const EVENTO = "tocamos:horario-cambio";
const cache = new Map<string, { raw: string | null; valor: Horario }>();

function leer(id: string): Horario {
  if (typeof window === "undefined") return VACIO;
  const raw = localStorage.getItem(clave(id));
  const c = cache.get(id);
  if (c && c.raw === raw) return c.valor;
  let valor: Horario;
  try {
    valor = raw
      ? (JSON.parse(raw) as Horario)
      : (SEMILLAS[id] ?? (id.startsWith("demo-") ? semillaGenerica(id) : VACIO));
  } catch {
    valor = VACIO;
  }
  cache.set(id, { raw, valor });
  return valor;
}

export function useHorario(id: string | null | undefined): Horario {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener(EVENTO, cb);
      window.addEventListener("storage", cb);
      return () => {
        window.removeEventListener(EVENTO, cb);
        window.removeEventListener("storage", cb);
      };
    },
    () => (id ? leer(id) : VACIO),
    () => VACIO,
  );
}

export function guardarHorario(id: string, h: Horario) {
  localStorage.setItem(clave(id), JSON.stringify(h));
  window.dispatchEvent(new Event(EVENTO));
}

export function restablecerHorario(id: string) {
  localStorage.removeItem(clave(id));
  window.dispatchEvent(new Event(EVENTO));
}

export const tieneHorario = (h: Horario) => h.abierto.length > 0 || h.fijas.length > 0;

const DIA_JS: Record<Dia, number> = {
  domingo: 0,
  lunes: 1,
  martes: 2,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
};

export type Hueco = { fecha: string; hora: string; texto: string; fija?: ClaseFija };

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Próximos huecos concretos (para elegir con un clic al pedir clase). */
export function proximosHuecos(h: Horario, dias = 14, max = 8): Hueco[] {
  const out: Hueco[] = [];
  const hoy = new Date();
  for (let i = 1; i <= dias && out.length < max; i++) {
    const d = new Date(hoy);
    d.setDate(hoy.getDate() + i);
    const dia = ORDEN_DIAS.find((k) => DIA_JS[k] === d.getDay())!;
    const etiqueta = d.toLocaleDateString("es-ES", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    for (const f of h.fijas.filter((x) => x.dia === dia && x.ocupadas < x.plazas))
      out.push({
        fecha: iso(d),
        hora: f.hora,
        texto: `${etiqueta}, ${f.hora} · ${f.titulo}`,
        fija: f,
      });
    for (const a of h.abierto.filter((x) => x.dia === dia))
      out.push({
        fecha: iso(d),
        hora: FRANJA_HORAS[a.franja].desde,
        texto: `${etiqueta}, ${FRANJA_HORAS[a.franja].desde}`,
      });
  }
  return out.slice(0, max);
}

/** ¿Cae la fecha y hora elegidas dentro de su horario? */
export function encajaEnHorario(h: Horario, fecha: string, hora: string) {
  if (!fecha || !hora || !tieneHorario(h)) return true;
  const d = new Date(`${fecha}T12:00`);
  const dia = ORDEN_DIAS.find((k) => DIA_JS[k] === d.getDay())!;
  if (h.fijas.some((f) => f.dia === dia && f.hora === hora)) return true;
  return h.abierto.some(
    (a) =>
      a.dia === dia && hora >= FRANJA_HORAS[a.franja].desde && hora < FRANJA_HORAS[a.franja].hasta,
  );
}
