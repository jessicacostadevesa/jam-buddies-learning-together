import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type DatosAlta = { nombre: string; email: string; password: string };
export const altaVacia: DatosAlta = { nombre: "", email: "", password: "" };

/**
 * Campos para crear la cuenta de alumno en el mismo momento de pedir una clase o un ensayo,
 * sin tener que pasar antes por la página de registro.
 */
export function CamposAlta({
  datos,
  onChange,
  prefijo,
  texto = "Creamos tu perfil de alumno al enviarla, para que puedas ver la respuesta y pagar. Los datos de la tarjeta solo se piden al pagar.",
}: {
  datos: DatosAlta;
  onChange: (d: DatosAlta) => void;
  prefijo: string;
  texto?: string;
}) {
  return (
    <fieldset className="space-y-3 rounded-[16px] bg-muted p-4">
      <legend className="sr-only">Tus datos</legend>
      <p className="text-sm font-semibold">Tus datos para enviar la petición</p>
      <p className="text-xs text-muted-foreground">{texto}</p>
      <div>
        <Label htmlFor={`${prefijo}-nombre`}>Nombre</Label>
        <Input
          id={`${prefijo}-nombre`}
          required
          autoComplete="name"
          value={datos.nombre}
          onChange={(e) => onChange({ ...datos, nombre: e.target.value })}
          className="mt-1"
        />
      </div>
      <div>
        <Label htmlFor={`${prefijo}-email`}>Email</Label>
        <Input
          id={`${prefijo}-email`}
          type="email"
          required
          autoComplete="email"
          value={datos.email}
          onChange={(e) => onChange({ ...datos, email: e.target.value })}
          className="mt-1"
        />
      </div>
      <div>
        <Label htmlFor={`${prefijo}-password`}>Contraseña</Label>
        <Input
          id={`${prefijo}-password`}
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={datos.password}
          onChange={(e) => onChange({ ...datos, password: e.target.value })}
          className="mt-1"
        />
      </div>
      <p className="text-xs">
        ¿Ya tienes cuenta?{" "}
        <Link to="/auth" className="font-semibold underline">
          Entra
        </Link>
      </p>
    </fieldset>
  );
}

/**
 * Crea la cuenta de alumno. Devuelve "ok" si ya hay sesión (se puede enviar la petición),
 * "confirmar" si hay que confirmar el email antes, o el mensaje de error.
 */
export async function crearCuentaAlumno(
  d: DatosAlta,
): Promise<{ estado: "ok" } | { estado: "confirmar" } | { estado: "error"; mensaje: string }> {
  const { data, error } = await supabase.auth.signUp({
    email: d.email.trim(),
    password: d.password,
    options: {
      emailRedirectTo: window.location.href,
      data: { nombre: d.nombre.trim(), rol: "alumno" },
    },
  });
  if (error) return { estado: "error", mensaje: error.message };
  return data.session ? { estado: "ok" } : { estado: "confirmar" };
}
