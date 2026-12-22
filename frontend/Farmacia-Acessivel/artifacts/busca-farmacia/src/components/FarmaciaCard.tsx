import { Navigation } from "lucide-react";
import type { Farmacia } from "@/hooks/useFarmacias";
import { rotaGoogleMaps } from "@/lib/utils";

interface FarmaciaCardProps {
  farmacia: Farmacia;
  selecionada: boolean;
  onVerNoMapa: () => void;
}

export function FarmaciaCard({ farmacia: f, selecionada, onVerNoMapa }: FarmaciaCardProps) {
  return (
    <div className={`rounded-xl p-4 border flex flex-col ${selecionada ? "border-green-600 bg-green-50" : "border-gray-200 bg-white"}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-bold text-gray-900 text-lg leading-snug">{f.nome}</h3>
        {f.distancia !== undefined && (
          <span className="shrink-0 text-green-800 font-semibold">{f.distancia.toLocaleString("pt-BR")} km</span>
        )}
      </div>
      <p className="text-gray-600">{[f.endereco, f.bairro].filter(Boolean).join(", ")}</p>
      <p className="text-gray-600 text-sm mb-3">{f.cidade}, {f.uf}</p>
      <div className="mt-auto flex gap-2 text-sm font-bold">
        <a
          href={rotaGoogleMaps(f.lat, f.lng)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 bg-green-700 hover:bg-green-800 text-white px-3 py-2 rounded-lg"
        >
          <Navigation className="w-3.5 h-3.5" />
          Como chegar
        </a>
        <button onClick={onVerNoMapa} className="px-3 py-2 rounded-lg text-green-800 hover:bg-green-100">
          Ver no mapa
        </button>
      </div>
    </div>
  );
}
