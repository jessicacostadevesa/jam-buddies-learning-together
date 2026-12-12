import { queryOptions } from "@tanstack/react-query";
import { listarProfes } from "@/lib/profes.functions";
import { listarLocales } from "@/lib/locales.functions";
import { demoEscuelas, demoLocales, demoProfes } from "@/lib/demo-data";
// Perfiles de ejemplo (ficticios, marcados con "(demo)") para enseñar el prototipo con contenido.
// Se muestran también en la web publicada. Para quitarlos, pon MOSTRAR_EJEMPLOS a false.
export const MOSTRAR_EJEMPLOS = true;

// Retira del escaparate los cuatro locales de ejemplo anteriores, sin borrar sus cuentas.
const LOCALES_EJEMPLO_ANTERIORES = new Set([
  "5d7b9f34-4432-4c43-b7f5-28e3daa45f0e",
  "389ffa8e-225d-4391-b074-791447741648",
  "edb2af9a-e077-40bd-bc56-358bac0fb780",
  "4a0997cd-05b2-404b-b253-7eb8d40494f9",
]);

export const profesQuery = queryOptions({
  queryKey: ["profes"],
  queryFn: async () => {
    const reales = await listarProfes();
    return MOSTRAR_EJEMPLOS ? [...reales, ...demoProfes, ...demoEscuelas] : reales;
  },
});
export const localesQuery = queryOptions({
  queryKey: ["locales-mapa"],
  queryFn: async () => {
    const reales = (await listarLocales()).filter((l) => !LOCALES_EJEMPLO_ANTERIORES.has(l.id));
    return MOSTRAR_EJEMPLOS ? [...reales, ...demoLocales] : reales;
  },
});
export type ProfePublico = Awaited<ReturnType<typeof listarProfes>>[number];
export type LocalPublico = Awaited<ReturnType<typeof listarLocales>>[number];
export const niveles: Record<string, string> = {
  inicial: "Empiezo de cero",
  intermedio: "Ya toco algo",
  avanzado: "Avanzado",
};
export const modalidades: Record<string, string> = {
  presencial: "En su aula",
  domicilio: "A domicilio",
  online: "Online",
};
export const precioHora = (n: number | null | undefined) =>
  n == null
    ? "Precio a consultar"
    : Number(n) === 0
      ? "Gratis"
      : `${Number(n).toLocaleString("es-ES")}€/hora`;
