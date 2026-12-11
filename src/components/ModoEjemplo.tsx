import { Link, useNavigate } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { tracks, type Track } from "@/components/Cassette";
import { Button } from "@/components/ui/button";
import { PERSONAS, entrarEjemplo, type RolEjemplo } from "@/lib/espacio";
import { cn } from "@/lib/utils";

const PISTA: Record<RolEjemplo, Track> = {
  alumno: "bandas",
  profe: "profes",
  escuela: "escuelas",
  local: "locales",
};
const ETIQUETA: Record<RolEjemplo, string> = {
  alumno: "Alumno",
  profe: "Profe",
  escuela: "Escuela",
  local: "Local",
};

/** Cuatro botones para entrar como un perfil de ejemplo, sin crear cuenta. */
export function EntrarComoEjemplo({ compacto = false }: { compacto?: boolean }) {
  const navigate = useNavigate();
  return (
    <div className={cn("grid gap-3", compacto ? "grid-cols-2" : "sm:grid-cols-2")}>
      {(Object.keys(PERSONAS) as RolEjemplo[]).map((rol) => {
        const p = PERSONAS[rol];
        const t = tracks[PISTA[rol]];
        const Icon = t.icon;
        return (
          <button
            key={rol}
            type="button"
            onClick={() => {
              entrarEjemplo(rol);
              void navigate({ to: "/mi-espacio" });
            }}
            className="flex items-start gap-3 rounded-[18px] border-2 border-border bg-card p-4 text-left transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                t.color,
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold uppercase text-muted-foreground">
                {ETIQUETA[rol]}
              </span>
              <span className="block font-semibold">{p.nombre.replace(" (demo)", "")}</span>
              {!compacto && (
                <span className="mt-1 block text-sm text-muted-foreground">{p.descripcion}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Pantalla para páginas privadas cuando no hay nadie dentro. */
export function NecesitasEntrar({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div>
      <SiteHeader />
      <main className="page-width max-w-3xl py-14">
        <h1 className="text-4xl md:text-5xl">{titulo}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{texto}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="primary">
            <Link to="/auth">Entrar o crear cuenta</Link>
          </Button>
        </div>
        <h2 className="mt-12 text-2xl">¿Solo quieres verlo? Entra como un perfil de ejemplo</h2>
        <p className="mt-2 text-muted-foreground">
          Sin registrarte: verás su espacio con reservas, mensajes y favoritos de prueba.
        </p>
        <div className="mt-5">
          <EntrarComoEjemplo />
        </div>
      </main>
    </div>
  );
}
