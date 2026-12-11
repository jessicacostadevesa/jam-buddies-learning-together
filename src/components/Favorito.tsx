import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useCuenta } from "@/lib/cuenta";
import { alternarFavorito, useEspacio } from "@/lib/espacio";
import { cn } from "@/lib/utils";

export type TipoFavorito = "profe" | "escuela" | "banda" | "local";

/** Corazón para guardar un profe, escuela, banda o local en «Mi espacio». */
export function Favorito({
  tipo,
  id,
  nombre,
  className,
}: {
  tipo: TipoFavorito;
  id: string;
  nombre: string;
  className?: string;
}) {
  const { data: cuenta } = useCuenta();
  const { favoritos } = useEspacio(cuenta?.id);
  const clave = `${tipo}:${id}`;
  const activo = favoritos.includes(clave);
  return (
    <button
      type="button"
      aria-pressed={activo}
      aria-label={activo ? `Quitar ${nombre} de favoritos` : `Guardar ${nombre} en favoritos`}
      title={activo ? "Quitar de favoritos" : "Guardar en favoritos"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!cuenta) {
          toast.info("Entra en tu cuenta (o prueba un perfil de ejemplo) para guardar favoritos.", {
            action: { label: "Entrar", onClick: () => window.location.assign("/auth") },
          });
          return;
        }
        alternarFavorito(cuenta.id, clave);
        if (!activo) toast.success(`${nombre} guardado en tus favoritos`);
      }}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-background transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        activo && "border-coral bg-coral/15",
        className,
      )}
    >
      <Heart
        className={cn("h-5 w-5", activo ? "fill-coral text-coral" : "text-foreground")}
        aria-hidden="true"
      />
    </button>
  );
}
