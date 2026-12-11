import { queryOptions } from "@tanstack/react-query";
import { listarProfes } from "@/lib/profes.functions";
import { listarLocales } from "@/lib/locales.functions";
import { demoEscuelas, demoLocales, demoProfes } from "@/lib/demo-data";
// Perfiles de ejemplo (ficticios, marcados con "(demo)") para enseñar el prototipo con contenido.
// Se muestran también en la web publicada. Para quitarlos, pon MOSTRAR_EJEMPLOS a false.
export const MOSTRAR_EJEMPLOS = true;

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
    const reales = await listarLocales();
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
