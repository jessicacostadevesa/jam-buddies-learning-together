import type { Database } from "@/integrations/supabase/types";
import { demoProfes, demoEscuelas, demoLocales } from "@/lib/demo-data";

type Row<T extends keyof Database["public"]["Tables"]> =
  Omit<Database["public"]["Tables"][T]["Insert"], "perfil_id">;

/** Datos exclusivamente ficticios: nunca se usan para completar cuentas ajenas. */
export const fichasDocentesEjemplo = [...demoProfes, ...demoEscuelas].map((p, i) => {
  const escuela = p.esEscuela;
  const slug = p.id.replace("demo-", "");
  const docente: Row<"profesor_detalles"> = {
    titular: p.titular,
    metodologia: escuela
      ? "Aprendemos canciones en grupos pequeños, repartimos las partes por nivel y ensayamos juntos. Cada trimestre cerramos con una actuación de alumnos."
      : "Elegimos una canción que te motive, la adaptamos a tu nivel y trabajamos ritmo, técnica y escucha tocándola. Te llevas un plan de práctica breve para casa.",
    experiencia: `${p.anios} años acompañando a músicos principiantes y preparando sus primeras actuaciones. Trayectoria ficticia para probar la ficha.`,
    formacion: "Formación en interpretación de música moderna y pedagogía musical; formación ficticia de prueba, no acreditada.",
    anios_ensenando: p.anios,
    niveles_alumnos: p.niveles,
    modalidades: p.modalidades,
    precio_hora: p.precio,
    estilos_otros: "Música de cine",
    es_escuela: escuela,
    publico: ["adolescentes", "adultos", "mayores"],
  };
  const detallesEscuela: Row<"escuela_detalles"> = {
    direccion: `Dirección ficticia de prueba ${i + 1}, ${p.ciudad}`,
    codigo_postal: p.ciudad === "Madrid" ? "28025" : p.ciudad === "Barcelona" ? "08005" : "46020",
    telefono: "000000000",
    email_contacto: `${slug}@example.com`,
    web: `https://${slug}.example.com`,
    instagram: `@${slug.replaceAll("-", "_")}_prueba`,
    anio_fundacion: 2026 - p.anios,
    num_profesores: 6,
    num_alumnos: 80,
    num_salas: 4,
    instalaciones: "Cuatro aulas insonorizadas, sala de ensayo equipada y zona de espera accesible.",
    servicios: ["Clases individuales", "Clases en grupo", "Combos y bandas", "Conciertos de alumnos", "Préstamo de instrumentos"],
    clase_prueba: true,
    matricula: 30,
    horario_atencion: "Lunes a viernes de 10:00 a 14:00 y de 16:00 a 21:00; sábados de 10:00 a 14:00.",
  };
  const fiscal: Row<"escuela_datos_fiscales"> = {
    razon_social: `${p.nombre} · Entidad ficticia`,
    cif: "NO-VALIDO-PRUEBA",
    responsable: "Responsable ficticio de prueba",
  };
  const programas: Row<"escuela_programas">[] = [
    { nombre: "Tu primera canción", descripcion: "Clase individual de iniciación con canciones elegidas por el alumno.", instrumento_id: 2, nivel: "inicial", formato: "individual", publico: "adultos", duracion: "60 minutos por semana", precio: 80, periodo_precio: "mes", plazas: 1 },
    { nombre: "Tu primera banda", descripcion: "Ensayo guiado, adaptación de versiones y actuación de fin de trimestre.", instrumento_id: 4, nivel: "intermedio", formato: "banda", publico: "adultos", duracion: "90 minutos por semana", precio: 65, periodo_precio: "mes", plazas: 6 },
  ];
  const equipo: Row<"escuela_equipo">[] = [
    { nombre: "Clara Vega · Prueba", especialidad: "Guitarra y combos", bio: "Profesora ficticia de música moderna y acompañamiento de bandas principiantes." },
    { nombre: "Leo Campos · Prueba", especialidad: "Batería y percusión", bio: "Profesor ficticio centrado en ritmo, escucha y primeros ensayos en grupo." },
  ];
  return {
    id: p.id, perfil: { nombre: p.nombre, ciudad: p.ciudad, zona: p.zona, bio: p.bio, foto_url: null },
    docente, escuela: escuela ? { detalles: detallesEscuela, fiscal, programas, equipo } : null,
    semanal: [{ dia: "martes" as const, hora_inicio: "16:00", hora_fin: "20:00" }, { dia: "sabado" as const, hora_inicio: "10:00", hora_fin: "14:00" }],
    especifico: [{ fecha_inicio: "2027-01-04", fecha_fin: "2027-01-31", disponible: true, hora_inicio: "17:00", hora_fin: "20:00", horas_max: 8, nota: "Horario especial de enero, datos de prueba." }],
    disponibilidad: [{ dia: "martes" as const, franja: "tarde" as const }, { dia: "sabado" as const, franja: "manana" as const }],
    evidencias: [],
  };
});

export const fichasLocalesEjemplo = demoLocales.map((p, i) => {
  const slug = p.id.replace("demo-", "");
  const detalles: Row<"local_detalles"> = {
    titular: p.nombre,
    tipos: p.tipos,
    direccion: `Dirección ficticia de prueba ${i + 1}, ${p.ciudad}`,
    codigo_postal: p.ciudad === "Madrid" ? "28012" : "08018",
    telefono: "000000000",
    email_contacto: `${slug}@example.com`,
    web: `https://${slug}.example.com`,
    instagram: `@${slug.replaceAll("-", "_")}_prueba`,
    horario_apertura: "Lunes a viernes de 16:00 a 23:00; sábados y domingos de 10:00 a 23:00.",
    aforo: 60,
    num_salas: 3,
    precio_hora_ensayo: p.precio,
    backline: ["Batería", "Ampli de guitarra", "Ampli de bajo", "Teclado", "Equipo de voces / PA"],
    equipamiento: "Salas insonorizadas, ventilación, atriles, cables y equipo de voces incluidos.",
    servicios: ["Jam sessions", "Conciertos de bandas noveles", "Bono de horas", "Alquiler de material"],
    condiciones_bandas: "Ensayos de 1 a 4 horas. Recoge el equipo al terminar; acuerda las actuaciones con el responsable. Condiciones ficticias de prueba.",
    accesible: true,
    estilos_otros: "Abierto a todos los estilos",
    latitud: p.lat,
    longitud: p.lng,
    organiza_jams: p.jams,
    organiza_conciertos: p.conciertos,
  };
  return { id: p.id, perfil: { nombre: p.nombre, ciudad: p.ciudad, zona: "Centro", bio: "Espacio ficticio equipado para ensayar y preparar tu primera actuación con la banda.", foto_url: null }, detalles,
    fiscal: { razon_social: `${p.nombre} · Entidad ficticia`, cif: "NO-VALIDO-PRUEBA", responsable: "Responsable ficticio de prueba" } };
});