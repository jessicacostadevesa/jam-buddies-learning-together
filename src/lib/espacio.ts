/**
 * «Mi espacio» · SIMULACIÓN para el prototipo.
 *
 * - Modo ejemplo: con un clic entras como uno de los cuatro perfiles de ejemplo (alumno, profe,
 *   escuela o local) sin crear ninguna cuenta. No toca la base de datos ni Supabase Auth.
 * - Espacio: favoritos, conversaciones y reservas de ejemplo de cada persona. Se guardan solo
 *   en este navegador (localStorage), igual que las bandas.
 *
 * Los usuarios reales también tienen espacio (favoritos y mensajes en el navegador); sus
 * reservas reales siguen en la base de datos, en «Mis reservas».
 */
import { useSyncExternalStore } from "react";
import { sembrarPeticionesEjemplo } from "@/lib/bandas";

export type RolEjemplo = "alumno" | "profe" | "escuela" | "local";

export type Persona = {
  rol: RolEjemplo;
  id: string;
  nombre: string;
  email: string;
  roles: string[];
  descripcion: string;
  ficha?: { to: "/profe/$id"; id: string };
};

export const PERSONAS: Record<RolEjemplo, Persona> = {
  alumno: {
    rol: "alumno",
    id: "demo-alumno-pablo",
    nombre: "Pablo Martín (demo)",
    email: "pablo.demo@ejemplo.test",
    roles: ["alumno"],
    descripcion: "Empieza con la batería en Madrid y busca banda de rock.",
  },
  profe: {
    rol: "profe",
    id: "demo-profe-lucia",
    nombre: "Lucía Ferrer (demo)",
    email: "lucia.demo@ejemplo.test",
    roles: ["profesor"],
    descripcion: "Profe de guitarra eléctrica en Lavapiés, verificada.",
    ficha: { to: "/profe/$id", id: "demo-profe-lucia" },
  },
  escuela: {
    rol: "escuela",
    id: "demo-escuela-garaje",
    nombre: "Escuela El Garaje (demo)",
    email: "garaje.demo@ejemplo.test",
    roles: ["profesor"],
    descripcion: "Escuela de música moderna con grupos y bandas de alumnos.",
    ficha: { to: "/profe/$id", id: "demo-escuela-garaje" },
  },
  local: {
    rol: "local",
    id: "demo-local-sotano",
    nombre: "El Sótano Ensayos (demo)",
    email: "sotano.demo@ejemplo.test",
    roles: ["local"],
    descripcion: "Salas de ensayo por horas en Madrid.",
  },
};

export type EstadoReserva = "pendiente_aceptacion" | "pendiente_pago" | "confirmada" | "rechazada";
export type Reserva = {
  id: string;
  tipo: "clase" | "ensayo" | "info";
  /** Con quién: el profe/local (vista alumno) o el alumno/banda (vista anfitrión). */
  con: string;
  conId?: string;
  detalle: string;
  inicio: string;
  horas: number;
  importe: number;
  estado: EstadoReserva;
  mensaje?: string;
};
export type Mensaje = { de: "yo" | "otro"; texto: string; fecha: string };
export type Conversacion = {
  id: string;
  con: string;
  tipo: "profe" | "escuela" | "local" | "banda" | "alumno";
  sobre: string;
  mensajes: Mensaje[];
  leida: boolean;
};
export type Espacio = {
  reservas: Reserva[];
  conversaciones: Conversacion[];
  favoritos: string[];
};

// ---------- Fechas relativas: el ejemplo siempre parece «de esta semana» ----------
function dia(offset: number, hora: number, min = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hora, min, 0, 0);
  return d.toISOString();
}
const hace = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString();

function semilla(id: string): Espacio {
  switch (id) {
    case PERSONAS.alumno.id:
      return {
        favoritos: [
          "profe:demo-profe-marcos",
          "escuela:demo-escuela-garaje",
          "banda:demo-banda-ruido-sur",
          "local:demo-local-sotano",
        ],
        reservas: [
          {
            id: "r-a1",
            tipo: "clase",
            con: "Marcos Gil (demo)",
            conId: "demo-profe-marcos",
            detalle: "Clase de batería · en su aula",
            inicio: dia(2, 18),
            horas: 1,
            importe: 30,
            estado: "confirmada",
          },
          {
            id: "r-a2",
            tipo: "clase",
            con: "Marcos Gil (demo)",
            conId: "demo-profe-marcos",
            detalle: "Clase de batería · en su aula",
            inicio: dia(9, 18),
            horas: 1,
            importe: 30,
            estado: "pendiente_pago",
          },
          {
            id: "r-a3",
            tipo: "ensayo",
            con: "El Sótano Ensayos (demo)",
            conId: "demo-local-sotano",
            detalle: "Ensayo con Ruido Sur · Sala A",
            inicio: dia(5, 11),
            horas: 2,
            importe: 24,
            estado: "pendiente_aceptacion",
          },
          {
            id: "r-a4",
            tipo: "clase",
            con: "Marcos Gil (demo)",
            conId: "demo-profe-marcos",
            detalle: "Primera clase de prueba",
            inicio: dia(-12, 18),
            horas: 1,
            importe: 30,
            estado: "confirmada",
          },
        ],
        conversaciones: [
          {
            id: "c-a1",
            con: "Ruido Sur (demo)",
            tipo: "banda",
            sobre: "Te han aceptado en la banda",
            leida: false,
            mensajes: [
              {
                de: "otro",
                texto: "¡Hola Pablo! Nos encantó tu mensaje. ¿Te vienes el sábado a ensayar?",
                fecha: hace(90),
              },
              {
                de: "yo",
                texto: "¡Claro! He pedido la Sala A del Sótano de 11 a 13.",
                fecha: hace(60),
              },
              {
                de: "otro",
                texto: "Perfecto. Llevamos «Last Nite» y «Mr. Brightside» 🥁",
                fecha: hace(20),
              },
            ],
          },
          {
            id: "c-a2",
            con: "Marcos Gil (demo)",
            tipo: "profe",
            sobre: "Clase de batería",
            leida: true,
            mensajes: [
              { de: "yo", texto: "¿Tengo que llevar baquetas a la clase?", fecha: hace(60 * 26) },
              {
                de: "otro",
                texto: "Si tienes, tráelas. Si no, te dejo unas. ¡Hasta el jueves!",
                fecha: hace(60 * 25),
              },
            ],
          },
          {
            id: "c-a3",
            con: "El Sótano Ensayos (demo)",
            tipo: "local",
            sobre: "Ensayo del sábado",
            leida: true,
            mensajes: [
              { de: "yo", texto: "¿La Sala A tiene batería completa?", fecha: hace(60 * 5) },
              {
                de: "otro",
                texto: "Sí: batería, 2 amplis de guitarra, uno de bajo y PA.",
                fecha: hace(60 * 4),
              },
            ],
          },
        ],
      };
    case PERSONAS.profe.id:
      return {
        favoritos: ["local:demo-local-tarima", "banda:demo-banda-mar-de-fondo"],
        reservas: [
          {
            id: "r-p1",
            tipo: "clase",
            con: "Diego Navarro (demo)",
            conId: "demo-alumno-diego",
            detalle: "Guitarra eléctrica · ya toca algo · en tu aula",
            inicio: dia(3, 19),
            horas: 1,
            importe: 25,
            estado: "pendiente_aceptacion",
            mensaje: "Quiero mejorar los solos de blues. Llevo un año tocando solo.",
          },
          {
            id: "r-p2",
            tipo: "clase",
            con: "Irene Soler (demo)",
            conId: "demo-alumno-irene",
            detalle: "Guitarra eléctrica · empieza de cero · online",
            inicio: dia(4, 20),
            horas: 1,
            importe: 25,
            estado: "pendiente_aceptacion",
            mensaje: "Nunca he tocado, ¿me puedes ayudar a elegir guitarra?",
          },
          {
            id: "r-p3",
            tipo: "clase",
            con: "Carla Vidal (demo)",
            detalle: "Guitarra acústica · online",
            inicio: dia(1, 18),
            horas: 1,
            importe: 25,
            estado: "confirmada",
          },
          {
            id: "r-p4",
            tipo: "clase",
            con: "Álex Romero (demo)",
            detalle: "Guitarra eléctrica · en tu aula",
            inicio: dia(2, 17),
            horas: 1.5,
            importe: 37.5,
            estado: "confirmada",
          },
          {
            id: "r-p5",
            tipo: "clase",
            con: "Pablo Martín (demo)",
            detalle: "Guitarra eléctrica · en tu aula",
            inicio: dia(6, 12),
            horas: 1,
            importe: 25,
            estado: "pendiente_pago",
          },
        ],
        conversaciones: [
          {
            id: "c-p1",
            con: "Diego Navarro (demo)",
            tipo: "alumno",
            sobre: "Petición de clase",
            leida: false,
            mensajes: [
              {
                de: "otro",
                texto: "Hola Lucía, ¿trabajáis improvisación en tus clases?",
                fecha: hace(45),
              },
            ],
          },
          {
            id: "c-p2",
            con: "Carla Vidal (demo)",
            tipo: "alumno",
            sobre: "Clase de mañana",
            leida: true,
            mensajes: [
              {
                de: "otro",
                texto: "¿Te paso las canciones que quiero sacar?",
                fecha: hace(60 * 30),
              },
              { de: "yo", texto: "Sí, mándame dos y las preparamos juntas.", fecha: hace(60 * 29) },
            ],
          },
        ],
      };
    case PERSONAS.escuela.id:
      return {
        favoritos: ["local:demo-local-sotano"],
        reservas: [
          {
            id: "r-e1",
            tipo: "info",
            con: "Pablo Martín (demo)",
            detalle: "Información · Batería iniciación (adultos)",
            inicio: dia(1, 10),
            horas: 1,
            importe: 0,
            estado: "pendiente_aceptacion",
            mensaje: "¿Queda plaza en el grupo de los martes? Empiezo de cero.",
          },
          {
            id: "r-e2",
            tipo: "clase",
            con: "Sara López (demo)",
            detalle: "Clase de prueba · Combo de rock",
            inicio: dia(3, 18),
            horas: 1,
            importe: 0,
            estado: "pendiente_aceptacion",
          },
          {
            id: "r-e3",
            tipo: "clase",
            con: "Hugo Ramos (demo)",
            detalle: "Guitarra · grupo de los lunes",
            inicio: dia(1, 18),
            horas: 1,
            importe: 18,
            estado: "confirmada",
          },
        ],
        conversaciones: [
          {
            id: "c-e1",
            con: "Pablo Martín (demo)",
            tipo: "alumno",
            sobre: "Grupo de batería",
            leida: false,
            mensajes: [
              {
                de: "otro",
                texto: "¿Prestáis batería para practicar entre clases?",
                fecha: hace(120),
              },
            ],
          },
        ],
      };
    case PERSONAS.local.id:
      return {
        favoritos: ["banda:demo-banda-ruido-sur"],
        reservas: [
          {
            id: "r-l1",
            tipo: "ensayo",
            con: "Pablo Martín (demo) · Ruido Sur",
            detalle: "Sala A",
            inicio: dia(5, 11),
            horas: 2,
            importe: 24,
            estado: "pendiente_aceptacion",
            mensaje: "Somos 4, rock. Necesitamos batería completa.",
          },
          {
            id: "r-l2",
            tipo: "ensayo",
            con: "Las Corcheas (demo)",
            detalle: "Sala B",
            inicio: dia(2, 20),
            horas: 2,
            importe: 24,
            estado: "pendiente_aceptacion",
          },
          {
            id: "r-l3",
            tipo: "ensayo",
            con: "Skándalo (demo)",
            detalle: "Sala A",
            inicio: dia(1, 19),
            horas: 3,
            importe: 36,
            estado: "confirmada",
          },
          {
            id: "r-l4",
            tipo: "ensayo",
            con: "Mar de Fondo (demo)",
            detalle: "Sala B",
            inicio: dia(3, 18),
            horas: 2,
            importe: 24,
            estado: "confirmada",
          },
          {
            id: "r-l5",
            tipo: "ensayo",
            con: "Combo El Garaje (demo)",
            detalle: "Sala A",
            inicio: dia(4, 17),
            horas: 2,
            importe: 24,
            estado: "pendiente_pago",
          },
        ],
        conversaciones: [
          {
            id: "c-l1",
            con: "Pablo Martín (demo)",
            tipo: "alumno",
            sobre: "Ensayo del sábado",
            leida: true,
            mensajes: [
              { de: "otro", texto: "¿La Sala A tiene batería completa?", fecha: hace(60 * 5) },
              {
                de: "yo",
                texto: "Sí: batería, 2 amplis de guitarra, uno de bajo y PA.",
                fecha: hace(60 * 4),
              },
            ],
          },
          {
            id: "c-l2",
            con: "Skándalo (demo)",
            tipo: "banda",
            sobre: "Ensayo de mañana",
            leida: false,
            mensajes: [
              {
                de: "otro",
                texto: "¿Podemos entrar 15 minutos antes para montar los vientos?",
                fecha: hace(30),
              },
            ],
          },
        ],
      };
    default:
      return { favoritos: [], reservas: [], conversaciones: [] };
  }
}

/** Datos extra (solo lectura) de cada perfil de ejemplo para su panel. */
export const PANEL = {
  profe: {
    visitas: 128,
    guardados: 14,
    valoracion: 4.9,
    resenas: [
      {
        autor: "Carla",
        texto: "Lucía hace que aprender sea divertido. En un mes ya tocaba mi primera canción.",
      },
      { autor: "Álex", texto: "Clases muy prácticas, siempre con canciones que te gustan." },
    ],
    alumnos: [
      { nombre: "Carla Vidal (demo)", nivel: "Ya toca algo", clases: 8, proxima: dia(1, 18) },
      { nombre: "Álex Romero (demo)", nivel: "Empieza de cero", clases: 3, proxima: dia(2, 17) },
      { nombre: "Pablo Martín (demo)", nivel: "Empieza de cero", clases: 1, proxima: dia(6, 12) },
    ],
  },
  escuela: {
    visitas: 342,
    guardados: 41,
    valoracion: 4.8,
    resenas: [{ autor: "Hugo", texto: "El combo de los viernes es lo mejor de mi semana." }],
    grupos: [
      { nombre: "Batería iniciación (adultos)", horario: "Martes 18:00", plazas: 6, ocupadas: 5 },
      { nombre: "Guitarra · grupo de los lunes", horario: "Lunes 18:00", plazas: 6, ocupadas: 6 },
      { nombre: "Combo de rock (14-17 años)", horario: "Viernes 17:30", plazas: 5, ocupadas: 4 },
      { nombre: "Canto moderno", horario: "Miércoles 19:00", plazas: 8, ocupadas: 3 },
    ],
    equipo: [
      { nombre: "Rubén", instrumento: "Batería" },
      { nombre: "Marta", instrumento: "Guitarra y bajo" },
      { nombre: "Inés", instrumento: "Voz" },
    ],
  },
  local: {
    visitas: 211,
    guardados: 27,
    valoracion: 4.7,
    resenas: [{ autor: "Skándalo", texto: "Salas limpias, buen equipo y precio justo." }],
    salas: ["Sala A", "Sala B"],
    eventos: [
      { titulo: "Jam de los jueves", fecha: dia(3, 21), apuntadas: 6 },
      { titulo: "Primer bolo: noche de bandas nuevas", fecha: dia(16, 20), apuntadas: 3 },
    ],
  },
};

// ---------- Almacenamiento ----------
const KEY_DEMO = "tocamos:modo-ejemplo";
const keyEspacio = (id: string) => `tocamos:espacio:${id}`;
const EVENTO = "tocamos:espacio-cambio";

function suscribir(cb: () => void) {
  window.addEventListener(EVENTO, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENTO, cb);
    window.removeEventListener("storage", cb);
  };
}
const avisar = () => window.dispatchEvent(new Event(EVENTO));

/** Perfil de ejemplo activo, o null. */
export function useModoEjemplo(): Persona | null {
  const rol = useSyncExternalStore(
    suscribir,
    () => window.localStorage.getItem(KEY_DEMO),
    () => null,
  );
  return rol && rol in PERSONAS ? PERSONAS[rol as RolEjemplo] : null;
}
export function entrarEjemplo(rol: RolEjemplo) {
  sembrarPeticionesEjemplo();
  window.localStorage.setItem(KEY_DEMO, rol);
  avisar();
}
export function salirEjemplo() {
  window.localStorage.removeItem(KEY_DEMO);
  avisar();
}

const cacheEspacio = new Map<string, { raw: string | null; valor: Espacio }>();
function leerEspacio(id: string): Espacio {
  const raw = window.localStorage.getItem(keyEspacio(id));
  const c = cacheEspacio.get(id);
  if (c && c.raw === raw) return c.valor;
  let valor = semilla(id);
  if (raw) {
    try {
      valor = JSON.parse(raw) as Espacio;
    } catch {
      /* semilla */
    }
  }
  cacheEspacio.set(id, { raw, valor });
  return valor;
}
const VACIO: Espacio = { favoritos: [], reservas: [], conversaciones: [] };

export function useEspacio(id: string | null | undefined): Espacio {
  return useSyncExternalStore(
    suscribir,
    () => (id ? leerEspacio(id) : VACIO),
    () => VACIO,
  );
}
function cambiar(id: string, f: (e: Espacio) => Espacio) {
  window.localStorage.setItem(keyEspacio(id), JSON.stringify(f(leerEspacio(id))));
  avisar();
}
export function reiniciarEspacio(id: string) {
  window.localStorage.removeItem(keyEspacio(id));
  avisar();
}

export function alternarFavorito(id: string, clave: string) {
  cambiar(id, (e) => ({
    ...e,
    favoritos: e.favoritos.includes(clave)
      ? e.favoritos.filter((x) => x !== clave)
      : [clave, ...e.favoritos],
  }));
}

export function responderReserva(id: string, reservaId: string, estado: EstadoReserva) {
  cambiar(id, (e) => ({
    ...e,
    reservas: e.reservas.map((r) => (r.id === reservaId ? { ...r, estado } : r)),
  }));
}

export function nuevaReserva(id: string, r: Omit<Reserva, "id" | "estado">) {
  const reserva: Reserva = { ...r, id: `r-${Date.now()}`, estado: "pendiente_aceptacion" };
  cambiar(id, (e) => ({ ...e, reservas: [reserva, ...e.reservas] }));
  if (r.mensaje)
    escribir(
      id,
      { con: r.con, tipo: r.tipo === "ensayo" ? "local" : "profe", sobre: r.detalle },
      r.mensaje,
    );
}

/** Añade un mensaje mío (crea la conversación si no existe) y simula una respuesta. */
export function escribir(
  id: string,
  dest: { con: string; tipo: Conversacion["tipo"]; sobre: string },
  texto: string,
) {
  const ahora = new Date().toISOString();
  let convId = "";
  cambiar(id, (e) => {
    const existente = e.conversaciones.find((c) => c.con === dest.con);
    convId = existente?.id ?? `c-${Date.now()}`;
    const conv: Conversacion = existente
      ? { ...existente, mensajes: [...existente.mensajes, { de: "yo", texto, fecha: ahora }] }
      : { id: convId, ...dest, leida: true, mensajes: [{ de: "yo", texto, fecha: ahora }] };
    return { ...e, conversaciones: [conv, ...e.conversaciones.filter((c) => c.id !== conv.id)] };
  });
  window.setTimeout(() => {
    cambiar(id, (e) => ({
      ...e,
      conversaciones: e.conversaciones.map((c) =>
        c.id === convId
          ? {
              ...c,
              leida: false,
              mensajes: [
                ...c.mensajes,
                {
                  de: "otro",
                  texto: "¡Recibido! Te contesto en un rato 🎶 (respuesta de ejemplo)",
                  fecha: new Date().toISOString(),
                },
              ],
            }
          : c,
      ),
    }));
  }, 2500);
}

/**
 * Abre (o reutiliza) una conversación con un primer mensaje de la plataforma, sin respuesta
 * simulada. Se usa cuando una banda acepta a alguien: a partir de ahí hablan por el chat.
 */
export function abrirConversacion(
  id: string,
  dest: { con: string; tipo: Conversacion["tipo"]; sobre: string },
  texto: string,
) {
  const ahora = new Date().toISOString();
  cambiar(id, (e) => {
    const existente = e.conversaciones.find((c) => c.con === dest.con);
    const conv: Conversacion = existente
      ? {
          ...existente,
          leida: false,
          mensajes: [...existente.mensajes, { de: "otro", texto, fecha: ahora }],
        }
      : {
          id: `c-${Date.now()}`,
          ...dest,
          leida: false,
          mensajes: [{ de: "otro", texto, fecha: ahora }],
        };
    return { ...e, conversaciones: [conv, ...e.conversaciones.filter((c) => c.id !== conv.id)] };
  });
}

// ---------- Avisos por email (preferencia; en el prototipo no se envían emails) ----------
export type AvisosEmail = "cada" | "diario" | "nunca";
const keyAvisos = (id: string) => `tocamos:avisos:${id}`;
const EVENTO_AVISOS = "tocamos:avisos-cambio";

export function useAvisosEmail(id: string | null | undefined): AvisosEmail {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener(EVENTO_AVISOS, cb);
      return () => window.removeEventListener(EVENTO_AVISOS, cb);
    },
    () => ((id && localStorage.getItem(keyAvisos(id))) as AvisosEmail | null) ?? "cada",
    () => "cada",
  );
}

export function guardarAvisosEmail(id: string, v: AvisosEmail) {
  localStorage.setItem(keyAvisos(id), v);
  window.dispatchEvent(new Event(EVENTO_AVISOS));
}

export function marcarLeida(id: string, convId: string) {
  const e = leerEspacio(id);
  if (e.conversaciones.find((c) => c.id === convId)?.leida) return;
  cambiar(id, (x) => ({
    ...x,
    conversaciones: x.conversaciones.map((c) => (c.id === convId ? { ...c, leida: true } : c)),
  }));
}

export const ESTADOS: Record<EstadoReserva, { texto: string; clase: string }> = {
  pendiente_aceptacion: { texto: "Esperando respuesta", clase: "bg-muted" },
  pendiente_pago: { texto: "Aceptada · falta pagar", clase: "bg-teacher-tint" },
  confirmada: { texto: "Confirmada", clase: "bg-venue-tint" },
  rechazada: { texto: "Rechazada", clase: "bg-coral/20" },
};

export const fechaCorta = (iso: string) =>
  new Date(iso).toLocaleString("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
export const euros = (n: number) =>
  n === 0 ? "Gratis" : `${n.toLocaleString("es-ES", { maximumFractionDigits: 2 })} €`;

/** Cómo saludar: nombre de pila para personas, nombre completo para escuelas y locales. */
/** Aviso para reservas aceptadas sin pagar: el hueco es para quien paga primero. */
export const AVISO_PAGO =
  "Paga cuanto antes: tu hueco no queda reservado hasta que pagues y, si otra persona paga antes esa misma hora, se la quedará.";

export function nombreCorto(nombre: string, rol?: string) {
  const limpio = nombre.replace(" (demo)", "");
  return rol === "escuela" || rol === "local" ? limpio : (limpio.split(" ")[0] ?? limpio);
}
