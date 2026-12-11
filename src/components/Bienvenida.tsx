import { Link } from "@tanstack/react-router";
import { useCuenta } from "@/lib/cuenta";
import { fechaCorta, nombreCorto, useEspacio } from "@/lib/espacio";

/** Franja para quien ya está dentro: le recuerda lo pendiente y le lleva a su espacio. */
export function Bienvenida() {
  const { data: cuenta } = useCuenta();
  const espacio = useEspacio(cuenta?.id);
  if (!cuenta) return null;
  const nombre = nombreCorto(
    cuenta.nombre,
    cuenta.ejemplo ?? (cuenta.roles.includes("local") ? "local" : undefined),
  );
  const proxima = espacio.reservas
    .filter((r) => r.estado === "confirmada" && new Date(r.inicio) > new Date())
    .sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  const sinLeer = espacio.conversaciones.filter((c) => !c.leida).length;
  const porPagar = espacio.reservas.filter((r) => r.estado === "pendiente_pago").length;
  const partes = [
    porPagar > 0 &&
      `${porPagar === 1 ? "1 clase aceptada" : `${porPagar} reservas aceptadas`} sin pagar: págala pronto para no perder el hueco`,
    proxima && `Lo próximo: ${proxima.con.replace(" (demo)", "")}, ${fechaCorta(proxima.inicio)}`,
    sinLeer > 0 && `${sinLeer} ${sinLeer === 1 ? "mensaje nuevo" : "mensajes nuevos"}`,
  ].filter(Boolean);
  return (
    <div className="border-b border-dotted bg-teacher-tint">
      <div className="page-width flex flex-wrap items-center justify-between gap-3 py-3">
        <p>
          <strong>Hola, {nombre}.</strong>{" "}
          {partes.length ? partes.join(" · ") : "Todo al día en tu espacio."}
        </p>
        <Link to="/mi-espacio" className="font-semibold underline underline-offset-4">
          Ir a mi espacio →
        </Link>
      </div>
    </div>
  );
}
