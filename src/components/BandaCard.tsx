import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Users } from "lucide-react";
import { CassetteCard } from "@/components/Cassette";
import { Favorito } from "@/components/Favorito";
import { Button } from "@/components/ui/button";
import { NIVELES, type Banda } from "@/lib/bandas";

export function BandaCard({ b }: { b: Banda }) {
  return (
    <CassetteCard
      track="bandas"
      label={b.escuela ? "Banda de alumnos · con profe" : "Banda"}
      price={b.estado === "completa" ? "Completa" : "Busca músicos"}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-band bg-band-tint font-display text-3xl">
          {b.nombre.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-[26px] leading-tight">{b.nombre}</h2>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {b.zona}, {b.ciudad}
          </p>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <Users className="h-4 w-4" aria-hidden="true" />
            {b.miembros} {b.miembros === 1 ? "miembro" : "miembros"} · nivel{" "}
            {NIVELES[b.nivel].toLowerCase()}
          </p>
        </div>
        <Favorito tipo="banda" id={b.id} nombre={b.nombre} />
      </div>
      {b.buscan.length > 0 && b.estado === "abierta" && (
        <p className="mt-5 rounded-[14px] bg-band-tint px-4 py-3 text-[17px] font-medium">
          Buscan:{" "}
          {b.buscan.map((x) => `${x.instrumento} (${NIVELES[x.nivel].toLowerCase()})`).join(", ")}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {b.estilos.map((s) => (
          <span key={s} className="rounded-full bg-muted px-3 py-1 text-xs">
            {s}
          </span>
        ))}
      </div>
      <Button asChild variant="secondary" className="mt-5 w-full">
        <Link to="/banda/$id" params={{ id: b.id }}>
          Ver banda
          <ArrowRight />
        </Link>
      </Button>
    </CassetteCard>
  );
}
