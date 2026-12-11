import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarCheck,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  UserRound,
  Users,
} from "lucide-react";
import { nombreCorto, salirEjemplo, useEspacio, useModoEjemplo } from "@/lib/espacio";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { CassetteLogo, tracks, type Track } from "@/components/Cassette";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/** Qué encuentras en cada sección de Explorar, en una frase. */
const secciones: { track: Track; texto: string }[] = [
  { track: "profes", texto: "Clases particulares, presenciales u online" },
  { track: "escuelas", texto: "Clases en grupo y bandas de alumnos" },
  { track: "bandas", texto: "Únete a una banda o crea la tuya" },
  { track: "locales", texto: "Salas de ensayo y escenarios para tocar" },
];

export function SiteHeader() {
  const qc = useQueryClient(),
    navigate = useNavigate();
  const { data: session } = useQuery({
    queryKey: ["header-session"],
    queryFn: async () => (await supabase.auth.getSession()).data.session,
  });
  const persona = useModoEjemplo();
  const espacio = useEspacio(persona?.id ?? session?.user.id);
  const sinLeer = espacio.conversaciones.filter((c) => !c.leida).length;
  const signedIn = !!session || !!persona;
  const { data: real } = useQuery({
    queryKey: ["header-account", session?.user.id],
    enabled: !!session && !persona,
    queryFn: async () => {
      if (!session) return null;
      const [roles, profile, requests] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", session.user.id),
        supabase.from("perfiles").select("nombre,foto_url").eq("id", session.user.id).maybeSingle(),
        supabase
          .from("reservas")
          .select("id", { count: "exact", head: true })
          .eq("anfitrion_id", session.user.id)
          .eq("estado", "pendiente_aceptacion"),
      ]);
      const r = (roles.data ?? []).map((x) => x.role as string);
      return {
        professional: r.includes("profesor") || r.includes("local"),
        musician: r.includes("alumno") || r.includes("profesor"),
        name: profile.data?.nombre ?? "",
        avatar: profile.data?.foto_url,
        pending: requests.count ?? 0,
      };
    },
  });
  const account = persona
    ? {
        professional: persona.rol !== "alumno",
        musician: persona.rol !== "local",
        name: persona.nombre.replace(" (demo)", ""),
        avatar: undefined as string | null | undefined,
        pending:
          persona.rol === "alumno"
            ? 0
            : espacio.reservas.filter((r) => r.estado === "pendiente_aceptacion").length,
      }
    : real;
  const avisos = (account?.pending ?? 0) + sinLeer;
  async function signOut() {
    if (persona) {
      salirEjemplo();
      await navigate({ to: "/auth" });
      return;
    }
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  const navLink =
    "rounded-full px-4 py-2 text-[15px] font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <header className="border-b border-dotted bg-background">
      <div className="page-width flex min-h-20 flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4 md:gap-x-6">
        <Link
          to="/"
          aria-label="¿tocamos? Inicio"
          className="flex items-center gap-2 font-display text-[24px] sm:gap-3 sm:text-[28px]"
        >
          <CassetteLogo />
          ¿tocamos?
        </Link>

        <nav
          aria-label="Principal"
          className="order-3 flex w-full items-center gap-1 md:order-none md:w-auto"
        >
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              className={cn(
                navLink,
                "flex items-center gap-1 bg-primary text-primary-foreground hover:bg-primary/90",
              )}
            >
              Explorar
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[320px] rounded-[20px] p-2">
              {secciones.map(({ track, texto }) => {
                const t = tracks[track];
                const Icon = t.icon;
                return (
                  <DropdownMenuItem key={track} asChild className="rounded-[14px] p-3">
                    <Link to="/explorar" search={{ pista: track, instrumento: "", donde: "" }}>
                      <span
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                          t.color,
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="flex flex-col">
                        <span className="font-semibold">{t.name}</span>
                        <span className="text-xs text-muted-foreground">{texto}</span>
                      </span>
                    </Link>
                  </DropdownMenuItem>
                );
              })}
              {!account?.professional && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="rounded-[14px] p-3">
                    <Link to="/para-profes">
                      <span className="flex flex-col">
                        <span className="font-semibold">¿Das clases o tienes un local?</span>
                        <span className="text-xs text-muted-foreground">
                          Crea tu ficha gratis y sin comisiones →
                        </span>
                      </span>
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <Link to="/como-funciona" className={navLink}>
            Cómo funciona
          </Link>
          <Link to="/" hash="preguntas" className={cn(navLink, "hidden sm:inline-flex md:hidden lg:inline-flex")}>
            Preguntas
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {!account?.professional && (
            <Link to="/para-profes" className={cn(navLink, "hidden md:inline-flex")}>
              <span className="lg:hidden">Para profes</span>
              <span className="hidden lg:inline">Para profes y locales</span>
            </Link>
          )}
          {signedIn ? (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-3 text-[15px] font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {account?.avatar ? (
                  <img src={account.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teacher-tint text-xs">
                    {account?.name.charAt(0) || "♪"}
                  </span>
                )}
                {persona ? nombreCorto(persona.nombre, persona.rol) : "Mi cuenta"}
                {persona && <span className="rounded-full bg-band-tint px-2 text-xs">ejemplo</span>}
                {avisos > 0 && (
                  <span className="rounded-full bg-coral px-2 text-xs text-white">{avisos}</span>
                )}
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-[16px] p-2">
                {account?.name && (
                  <DropdownMenuLabel>
                    {account.name}
                    {persona && (
                      <span className="block text-xs font-normal text-muted-foreground">
                        Perfil de ejemplo
                      </span>
                    )}
                  </DropdownMenuLabel>
                )}
                <DropdownMenuItem asChild>
                  <Link to="/mi-espacio">
                    <LayoutDashboard /> Mi espacio
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  {persona ? (
                    <Link to="/mi-espacio" search={{ seccion: "reservas" }}>
                      <CalendarCheck />
                      {account?.professional
                        ? `Solicitudes${account.pending ? ` · ${account.pending}` : ""}`
                        : "Mis reservas"}
                    </Link>
                  ) : (
                    <Link to="/reservas">
                      <CalendarCheck />
                      {account?.professional
                        ? `Solicitudes${account.pending ? ` · ${account.pending}` : ""}`
                        : "Mis reservas"}
                    </Link>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/mi-espacio" search={{ seccion: "mensajes" }}>
                    <MessageCircle /> Mensajes{sinLeer ? ` · ${sinLeer}` : ""}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/mi-espacio" search={{ seccion: "favoritos" }}>
                    <Heart /> Favoritos
                  </Link>
                </DropdownMenuItem>
                {account?.musician && (
                  <DropdownMenuItem asChild>
                    <Link to="/mis-bandas">
                      <Users /> Mis bandas
                    </Link>
                  </DropdownMenuItem>
                )}
                {persona?.ficha ? (
                  <DropdownMenuItem asChild>
                    <Link to="/profe/$id" params={{ id: persona.ficha.id }}>
                      <UserRound /> Mi ficha pública
                    </Link>
                  </DropdownMenuItem>
                ) : (
                  !persona && (
                    <DropdownMenuItem asChild>
                      <Link to="/perfil">
                        <UserRound />{" "}
                        {account?.professional ? "Editar mi ficha" : "Editar mi perfil"}
                      </Link>
                    </DropdownMenuItem>
                  )
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={signOut}>
                  <LogOut /> {persona ? "Salir del ejemplo" : "Salir"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="secondary" className="text-[15px]">
              <Link to="/auth">Entrar</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
