import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Farmacia } from "@/hooks/useFarmacias";
import { rotaGoogleMaps } from "@/lib/utils";

const BRASIL: [number, number] = [-14.235, -51.925];

function pino(cor: string, altura: number) {
  const largura = altura * 0.7;
  return L.divIcon({
    className: "",
    html: `<svg viewBox="0 0 28 40" width="${largura}" height="${altura}" aria-hidden="true">
      <path d="M14 1C6.8 1 1 6.8 1 14c0 9.5 13 25 13 25s13-15.5 13-25C27 6.8 21.2 1 14 1z" fill="${cor}" stroke="#fff" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="5" fill="#fff"/></svg>`,
    iconSize: [largura, altura],
    iconAnchor: [largura / 2, altura],
    popupAnchor: [0, -altura],
  });
}

const PINO = pino("#15803d", 36);
const PINO_SELECIONADO = pino("#b45309", 46);
const PINO_VOCE = pino("#1d4ed8", 42);

interface MapViewProps {
  farmacias: Farmacia[];
  selecionada: string | null;
  local: { lat: number; lng: number } | null;
  /** Mostra todas as farmácias, em vez de aproximar no usuário. */
  enquadrarTodas: boolean;
  carregando: boolean;
}

function Enquadrar({ farmacias, selecionada, local, enquadrarTodas }: Omit<MapViewProps, "carregando">) {
  const map = useMap();

  useEffect(() => {
    if (local && !enquadrarTodas) {
      map.flyTo(local, 15, { duration: 1 });
    } else if (farmacias.length) {
      const pontos = local ? [...farmacias, local] : farmacias;
      map.flyToBounds(L.latLngBounds(pontos.map((p) => [p.lat, p.lng])), { padding: [40, 40], maxZoom: 15, duration: 1 });
    }
  }, [map, farmacias, local, enquadrarTodas]);

  useEffect(() => {
    const f = farmacias.find((x) => x.id === selecionada);
    if (f) map.flyTo(f, 16, { duration: 1 });
  }, [map, farmacias, selecionada]);

  return null;
}

export function MapView({ carregando, ...props }: MapViewProps) {
  const { farmacias, selecionada, local } = props;
  return (
    // isolate: os z-index do Leaflet não passam por cima do cabeçalho
    <div className="relative isolate w-full h-[400px] md:h-[520px] rounded-xl overflow-hidden border border-gray-200" aria-busy={carregando}>
      {carregando && (
        <div className="absolute inset-0 z-[1000] grid place-items-center bg-white/70 font-semibold text-green-800">
          Buscando farmácias...
        </div>
      )}
      <MapContainer center={BRASIL} zoom={4} className="h-full w-full" scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <Enquadrar {...props} />
        {local && (
          <Marker position={local} icon={PINO_VOCE} title="Você está aqui" zIndexOffset={1000}>
            <Popup>Você está aqui</Popup>
          </Marker>
        )}
        {farmacias.map((f) => (
          <Marker key={f.id} position={f} icon={selecionada === f.id ? PINO_SELECIONADO : PINO} title={f.nome} alt={f.nome}>
            <Popup>
              <strong className="text-sm">{f.nome}</strong>
              <br />
              {[f.endereco, f.bairro, f.cidade].filter(Boolean).join(", ")}
              <br />
              <a href={rotaGoogleMaps(f.lat, f.lng)} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 font-bold">
                Como chegar
              </a>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
