/**
 * Bandas · SIMULACIÓN para el prototipo.
 *
 * Todavía no hay tablas de bandas en la base de datos. Las bandas de ejemplo van en el código y
 * las que crean los usuarios, junto con las peticiones para unirse, se guardan solo en el
 * navegador (localStorage). Cuando existan las tablas, este archivo es el único que habría que
 * cambiar para leer y escribir en la base de datos.
 */
import { useEffect, useSyncExternalStore } from "react";
import { abrirConversacion } from "@/lib/espacio";
import { supabase } from "@/integrations/supabase/client";

export type Nivel = "inicial" | "intermedio" | "avanzado";
export type Dia = "lunes" | "martes" | "miercoles" | "jueves" | "viernes" | "sabado" | "domingo";
export type Franja = "manana" | "tarde" | "noche";

export type Banda = {
  id: string;
  nombre: string;
  descripcion: string;
  ciudad: string;
  zona: string;
  estilos: string[];
  referentes: string[];
  nivel: Nivel;
  miembros: number;
  cubiertos: string[];
  buscan: { instrumento: string; nivel: Nivel }[];
  objetivos: string[];
  repertorio: "versiones" | "propios" | "ambos";
  local: boolean;
  edad: string;
  disponibilidad: { dia: Dia; franja: Franja }[];
  escuela?: string;
  estado: "abierta" | "completa";
  creadorId: string;
  creadorNombre: string;
  contacto: string;
  creada: string;
};

export type PeticionBanda = {
  id: string;
  bandaId: string;
  bandaNombre: string;
  solicitanteId: string;
  solicitanteNombre: string;
  solicitanteEmail: string;
  instrumento: string;
  mensaje: string;
  estado: "pendiente" | "aceptada" | "rechazada";
  fecha: string;
};

export const NIVELES: Record<Nivel, string> = {
  inicial: "Empezando",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};
export const DIAS: Record<Dia, string> = {
  lunes: "Lunes",
  martes: "Martes",
  miercoles: "Miércoles",
  jueves: "Jueves",
  viernes: "Viernes",
  sabado: "Sábado",
  domingo: "Domingo",
};
export const FRANJAS: Record<Franja, string> = { manana: "mañana", tarde: "tarde", noche: "noche" };
export const REPERTORIO: Record<Banda["repertorio"], string> = {
  versiones: "Versiones",
  propios: "Temas propios",
  ambos: "Versiones y temas propios",
};
export const OBJETIVOS = [
  "Pasarlo bien sin presión",
  "Tocar en directo",
  "Componer temas propios",
  "Grabar una maqueta",
  "Aprender tocando en grupo",
];
export const EDADES = ["Menores de 18", "18-30", "30-45", "Más de 45", "Todas las edades"];
export const INSTRUMENTOS = [
  "Voz",
  "Guitarra eléctrica",
  "Guitarra acústica",
  "Bajo eléctrico",
  "Batería",
  "Teclado",
  "Saxofón",
  "Trompeta",
  "Violín",
  "Percusión",
];
export const ESTILOS = [
  "Rock",
  "Pop",
  "Indie",
  "Punk",
  "Metal",
  "Blues",
  "Funk",
  "Soul",
  "Jazz",
  "Reggae",
  "Ska",
  "Folk",
  "Electrónica",
  "Hip hop",
  "Flamenco",
];

const demo = (b: Omit<Banda, "creadorId" | "creada">): Banda => ({
  ...b,
  // La banda de la escuela de ejemplo es «suya»: así puede gestionar peticiones en el modo ejemplo.
  creadorId: b.id === "demo-banda-garaje-combo" ? "demo-escuela-garaje" : "demo",
  creada: "2026-11-01T10:00:00.000Z",
});

export const demoBandas: Banda[] = [
  demo({
    id: "demo-banda-ruido-sur",
    nombre: "Ruido Sur (demo)",
    descripcion:
      "Tres colegas que empezamos hace un año. Tocamos versiones de rock de los 2000 y queremos dar nuestro primer concierto antes del verano.",
    ciudad: "Madrid",
    zona: "Usera",
    estilos: ["Rock", "Indie"],
    referentes: ["The Strokes", "Arctic Monkeys", "Vetusta Morla"],
    nivel: "intermedio",
    miembros: 3,
    cubiertos: ["Voz", "Guitarra eléctrica", "Bajo eléctrico"],
    buscan: [{ instrumento: "Batería", nivel: "intermedio" }],
    objetivos: ["Tocar en directo", "Pasarlo bien sin presión"],
    repertorio: "versiones",
    local: true,
    edad: "18-30",
    disponibilidad: [
      { dia: "martes", franja: "tarde" },
      { dia: "sabado", franja: "manana" },
    ],
    estado: "abierta",
    creadorNombre: "Álex",
    contacto: "ruidosur.demo@ejemplo.test",
  }),
  demo({
    id: "demo-banda-las-corcheas",
    nombre: "Las Corcheas (demo)",
    descripcion:
      "Banda de pop y soul formada en un taller de canto. Buscamos teclista y guitarra para montar un repertorio de versiones con mucho groove.",
    ciudad: "Barcelona",
    zona: "Gràcia",
    estilos: ["Pop", "Soul", "Funk"],
    referentes: ["Amy Winehouse", "Jamiroquai", "Rosalía"],
    nivel: "inicial",
    miembros: 2,
    cubiertos: ["Voz", "Bajo eléctrico"],
    buscan: [
      { instrumento: "Teclado", nivel: "inicial" },
      { instrumento: "Guitarra eléctrica", nivel: "inicial" },
    ],
    objetivos: ["Aprender tocando en grupo", "Pasarlo bien sin presión"],
    repertorio: "versiones",
    local: false,
    edad: "30-45",
    disponibilidad: [{ dia: "miercoles", franja: "noche" }],
    estado: "abierta",
    creadorNombre: "Marta",
    contacto: "lascorcheas.demo@ejemplo.test",
  }),
  demo({
    id: "demo-banda-garaje-combo",
    nombre: "Combo El Garaje (demo)",
    descripcion:
      "Banda de alumnos de la Escuela El Garaje. Ensayamos en la escuela con un profe y cerramos el trimestre con un concierto en sala.",
    ciudad: "Madrid",
    zona: "Carabanchel",
    estilos: ["Punk", "Rock"],
    referentes: ["Green Day", "Los Planetas", "Ramones"],
    nivel: "inicial",
    miembros: 4,
    cubiertos: ["Voz", "Guitarra eléctrica", "Batería", "Bajo eléctrico"],
    buscan: [{ instrumento: "Guitarra eléctrica", nivel: "inicial" }],
    objetivos: ["Tocar en directo", "Aprender tocando en grupo"],
    repertorio: "ambos",
    local: true,
    edad: "Menores de 18",
    disponibilidad: [{ dia: "viernes", franja: "tarde" }],
    escuela: "Escuela El Garaje (demo)",
    estado: "abierta",
    creadorNombre: "Escuela El Garaje",
    contacto: "garaje.demo@ejemplo.test",
  }),

];

// ---------- Almacenamiento en el navegador ----------

export const RESPONSABLE_BANDA_PRUEBA = "68a4574b-3f4e-4077-bebc-344e06f3de8c";
export const bandaPrueba: Banda = {
  id: "banda-prueba-encuentro",
  nombre: "Encuentro · Prueba",
  descripcion: "Proyecto ficticio de tres músicos amateurs. Preparamos versiones adaptadas a nuestro nivel y un primer concierto, con ensayos tranquilos y objetivos compartidos.",
  ciudad: "Madrid", zona: "Usera", estilos: ["Pop", "Indie", "Soul"],
  referentes: ["Vetusta Morla", "The Strokes", "Amy Winehouse"],
  nivel: "intermedio", miembros: 3,
  cubiertos: ["Voz", "Guitarra eléctrica", "Bajo eléctrico"],
  buscan: [{ instrumento: "Batería", nivel: "inicial" }, { instrumento: "Teclado", nivel: "intermedio" }],
  objetivos: ["Pasarlo bien sin presión", "Tocar en directo", "Aprender tocando en grupo"],
  repertorio: "versiones", local: true, edad: "Todas las edades",
  disponibilidad: [{ dia: "martes", franja: "tarde" }, { dia: "sabado", franja: "manana" }],
  estado: "abierta", creadorId: RESPONSABLE_BANDA_PRUEBA,
  creadorNombre: "Alex Rivera · Prueba banda", contacto: "prueba.banda.tocamos@example.com",
  creada: "2026-12-12T06:37:00.000Z",
};

const KEY_BANDAS = "tocamos:bandas";
const KEY_PETICIONES = "tocamos:peticiones-banda";
const EVENTO = "tocamos:bandas-cambio";

function leer<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "[]") as T[];
  } catch {
    return [];
  }
}
function escribir<T>(key: string, valor: T[]) {
  window.localStorage.setItem(key, JSON.stringify(valor));
  window.dispatchEvent(new Event(EVENTO));
}
function suscribir(cb: () => void) {
  window.addEventListener(EVENTO, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENTO, cb);
    window.removeEventListener("storage", cb);
  };
}

// Instantánea en caché: useSyncExternalStore necesita la misma referencia si nada cambia.
let cache: { raw: string; bandas: Banda[]; peticiones: PeticionBanda[] } | null = null;
const vacio = { bandas: demoBandas, peticiones: [] as PeticionBanda[] };
function instantanea() {
  const raw =
    (window.localStorage.getItem(KEY_BANDAS) ?? "") +
    "|" +
    (window.localStorage.getItem(KEY_PETICIONES) ?? "");
  if (!cache || cache.raw !== raw) {
    cache = {
      raw,
      bandas: [...leer<Banda>(KEY_BANDAS), ...demoBandas],
      peticiones: leer<PeticionBanda>(KEY_PETICIONES),
    };
  }
  return cache;
}

/** Bandas (las creadas en este navegador primero, luego las de ejemplo) y peticiones. */
export function useBandas(): { bandas: Banda[]; peticiones: PeticionBanda[] } {
  useEffect(() => {
    let activo = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (activo && data.user) prepararBandaPrueba(data.user.id);
    }).catch(() => { /* Sin sesión: solo se muestran los ejemplos públicos. */ });
    return () => { activo = false; };
  }, []);
  return useSyncExternalStore(suscribir, instantanea, () => vacio);
}

/** Solo instala el proyecto local cuando entra su cuenta responsable; no modifica otras bandas. */
export function prepararBandaPrueba(usuarioId: string) {
  if (usuarioId !== RESPONSABLE_BANDA_PRUEBA) return;
  const actuales = leer<Banda>(KEY_BANDAS);
  if (actuales.some((b) => b.id === bandaPrueba.id)) return;
  escribir(KEY_BANDAS, [bandaPrueba, ...actuales]);
}

const nuevoId = (p: string) =>
  `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function crearBanda(b: Omit<Banda, "id" | "creada" | "estado">): Banda {
  const banda: Banda = {
    ...b,
    id: nuevoId("banda"),
    creada: new Date().toISOString(),
    estado: "abierta",
  };
  escribir(KEY_BANDAS, [banda, ...leer<Banda>(KEY_BANDAS)]);
  return banda;
}

export function cambiarEstadoBanda(id: string, estado: Banda["estado"]) {
  escribir(
    KEY_BANDAS,
    leer<Banda>(KEY_BANDAS).map((b) => (b.id === id ? { ...b, estado } : b)),
  );
}

export function borrarBanda(id: string) {
  escribir(
    KEY_BANDAS,
    leer<Banda>(KEY_BANDAS).filter((b) => b.id !== id),
  );
  escribir(
    KEY_PETICIONES,
    leer<PeticionBanda>(KEY_PETICIONES).filter((p) => p.bandaId !== id),
  );
}

export function pedirUnirse(p: Omit<PeticionBanda, "id" | "estado" | "fecha">) {
  const peticiones = leer<PeticionBanda>(KEY_PETICIONES);
  if (
    peticiones.some(
      (x) =>
        x.bandaId === p.bandaId && x.solicitanteId === p.solicitanteId && x.estado === "pendiente",
    )
  )
    throw new Error("Ya tienes una petición pendiente con esta banda");
  escribir(KEY_PETICIONES, [
    { ...p, id: nuevoId("peticion"), estado: "pendiente", fecha: new Date().toISOString() },
    ...peticiones,
  ]);
}

export function responderPeticion(id: string, estado: "aceptada" | "rechazada") {
  const p = leer<PeticionBanda>(KEY_PETICIONES).find((x) => x.id === id);
  escribir(
    KEY_PETICIONES,
    leer<PeticionBanda>(KEY_PETICIONES).map((x) => (x.id === id ? { ...x, estado } : x)),
  );
  if (!p || estado !== "aceptada") return;
  // Toda la comunicación va por el chat de la plataforma: no se comparten emails.
  const banda = [...leer<Banda>(KEY_BANDAS), ...demoBandas].find((b) => b.id === p.bandaId);
  if (banda)
    abrirConversacion(
      banda.creadorId,
      { con: p.solicitanteNombre, tipo: "alumno", sobre: `Banda ${p.bandaNombre}` },
      `Has aceptado a ${p.solicitanteNombre} en ${p.bandaNombre} (tocaría ${p.instrumento.toLowerCase()}). Escribidle aquí para quedar.`,
    );
  abrirConversacion(
    p.solicitanteId,
    { con: p.bandaNombre, tipo: "banda", sobre: "Te han aceptado en la banda" },
    `¡${p.bandaNombre} te ha aceptado! Hablad por aquí para conoceros y quedar para el primer ensayo.`,
  );
}

export function cancelarPeticion(id: string) {
  escribir(
    KEY_PETICIONES,
    leer<PeticionBanda>(KEY_PETICIONES).filter((p) => p.id !== id),
  );
}

export const esDemo = (id: string) => id.startsWith("demo-");

/** Peticiones de ejemplo para que «Mis bandas» no esté vacío en el modo ejemplo. */
export function sembrarPeticionesEjemplo() {
  const actuales = leer<PeticionBanda>(KEY_PETICIONES);
  const semillas: PeticionBanda[] = [
    {
      id: "peticion-demo-pablo",
      bandaId: "demo-banda-ruido-sur",
      bandaNombre: "Ruido Sur (demo)",
      solicitanteId: "demo-alumno-pablo",
      solicitanteNombre: "Pablo Martín (demo)",
      solicitanteEmail: "pablo.demo@ejemplo.test",
      instrumento: "Batería",
      mensaje: "Llevo seis meses con la batería y me flipan los Strokes.",
      estado: "aceptada",
      fecha: "2026-12-01T10:00:00.000Z",
    },
    {
      id: "peticion-demo-diego",
      bandaId: "demo-banda-garaje-combo",
      bandaNombre: "Combo El Garaje (demo)",
      solicitanteId: "demo-alumno-diego",
      solicitanteNombre: "Diego Navarro (demo)",
      solicitanteEmail: "diego.demo@ejemplo.test",
      instrumento: "Guitarra eléctrica",
      mensaje: "Toco desde hace un año, sobre todo punk y rock.",
      estado: "pendiente",
      fecha: "2026-12-05T10:00:00.000Z",
    },
    {
      id: "peticion-demo-sara",
      bandaId: "demo-banda-garaje-combo",
      bandaNombre: "Combo El Garaje (demo)",
      solicitanteId: "demo-alumna-sara",
      solicitanteNombre: "Sara López (demo)",
      solicitanteEmail: "sara.demo@ejemplo.test",
      instrumento: "Guitarra eléctrica",
      mensaje: "",
      estado: "pendiente",
      fecha: "2026-12-06T10:00:00.000Z",
    },
  ].filter((p) => !actuales.some((x) => x.id === p.id)) as PeticionBanda[];
  if (semillas.length) escribir(KEY_PETICIONES, [...actuales, ...semillas]);
}
