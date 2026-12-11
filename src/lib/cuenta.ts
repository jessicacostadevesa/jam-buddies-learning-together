import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useModoEjemplo, type RolEjemplo } from "@/lib/espacio";

export type Cuenta = {
  id: string;
  email: string;
  nombre: string;
  roles: string[];
  /** Perfil de ejemplo activo (sin cuenta real), si lo hay. */
  ejemplo?: RolEjemplo;
};

/**
 * Quién está dentro: el perfil de ejemplo activo o el usuario con sesión iniciada (o null),
 * con su nombre y sus roles.
 */
export function useCuenta(): { data: Cuenta | null | undefined; isPending: boolean } {
  const persona = useModoEjemplo();
  const real = useQuery({
    queryKey: ["cuenta"],
    enabled: !persona,
    queryFn: async (): Promise<Cuenta | null> => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return null;
      const [roles, perfil] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", data.user.id),
        supabase.from("perfiles").select("nombre").eq("id", data.user.id).maybeSingle(),
      ]);
      return {
        id: data.user.id,
        email: data.user.email ?? "",
        nombre:
          perfil.data?.nombre ||
          (data.user.user_metadata?.["nombre"] as string | undefined) ||
          (data.user.email ?? "").split("@")[0] ||
          "",
        roles: (roles.data ?? []).map((r) => r.role as string),
      };
    },
  });
  if (persona)
    return {
      data: {
        id: persona.id,
        email: persona.email,
        nombre: persona.nombre,
        roles: persona.roles,
        ejemplo: persona.rol,
      },
      isPending: false,
    };
  return { data: real.data, isPending: real.isPending };
}

/** Pueden crear bandas los alumnos y los profes o escuelas (no los locales). */
export const puedeCrearBanda = (c: Cuenta | null | undefined) =>
  !!c && (c.roles.includes("alumno") || c.roles.includes("profesor"));
