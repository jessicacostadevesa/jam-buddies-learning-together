import { beforeEach, describe, expect, it } from "vitest";
import { demoProfes, demoEscuelas, demoLocales } from "@/lib/demo-data";
import { demoBandas, prepararBandaPrueba, RESPONSABLE_BANDA_PRUEBA } from "@/lib/bandas";
import { fichasDocentesEjemplo, fichasLocalesEjemplo } from "@/lib/perfiles-ejemplo";

describe("Perfiles de ejemplo solicitados", () => {
  beforeEach(() => localStorage.clear());
  it("deja exactamente tres profes demo", () => expect(demoProfes).toHaveLength(3));
  it("deja exactamente tres escuelas demo", () => expect(demoEscuelas).toHaveLength(3));
  it("deja exactamente tres bandas demo", () => expect(demoBandas).toHaveLength(3));
  it("deja exactamente tres locales demo", () => expect(demoLocales).toHaveLength(3));
  it("crea una sola banda local para la cuenta responsable", () => {
    prepararBandaPrueba(RESPONSABLE_BANDA_PRUEBA);
    prepararBandaPrueba(RESPONSABLE_BANDA_PRUEBA);
    const bandas = JSON.parse(localStorage.getItem("tocamos:bandas") ?? "[]") as { nombre: string; creadorId: string }[];
    expect(bandas).toHaveLength(1);
    expect(bandas[0]?.nombre).toBe("Encuentro · Prueba");
    expect(bandas[0]?.creadorId).toBe(RESPONSABLE_BANDA_PRUEBA);
  });
  it("no crea bandas de prueba en otras cuentas", () => {
    prepararBandaPrueba("otra-cuenta");
    expect(localStorage.getItem("tocamos:bandas")).toBeNull();
  });
  it("completa las fichas docentes sin fotos ni vídeos", () => {
    expect(fichasDocentesEjemplo).toHaveLength(6);
    for (const p of fichasDocentesEjemplo) {
      expect(p.perfil.foto_url).toBeNull();
      expect(p.evidencias).toHaveLength(0);
      for (const value of Object.values(p.docente)) expect(value).not.toBeNull();
      expect(p.docente.metodologia?.length).toBeGreaterThan(30);
      expect(p.docente.formacion?.length).toBeGreaterThan(30);
      expect(p.semanal).not.toHaveLength(0);
      expect(p.especifico).not.toHaveLength(0);
      if (p.docente.es_escuela) {
        expect(p.escuela?.programas).toHaveLength(2);
        expect(p.escuela?.equipo).toHaveLength(2);
        for (const value of Object.values(p.escuela?.detalles ?? {})) expect(value).not.toBeNull();
      }
    }
  });
  it("completa las fichas de local sin fotos ni vídeos", () => {
    expect(fichasLocalesEjemplo).toHaveLength(3);
    for (const p of fichasLocalesEjemplo) {
      expect(p.perfil.foto_url).toBeNull();
      for (const value of Object.values(p.detalles)) expect(value).not.toBeNull();
      expect(p.detalles.backline?.length).toBeGreaterThan(0);
      expect(p.detalles.precio_hora_ensayo).toBeGreaterThan(0);
    }
  });
});