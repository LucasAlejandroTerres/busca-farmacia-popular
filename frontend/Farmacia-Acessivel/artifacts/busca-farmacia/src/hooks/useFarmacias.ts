import { useQuery } from '@tanstack/react-query';
import { ESTADOS_BRASIL, type Farmacia } from '../data/mock';
import { semAcento } from '../lib/utils';

// Os dados são arquivos estáticos (public/dados/<UF>.json), gerados por etl/gerar_json.py.
type Linha = [nome: string, endereco: string, bairro: string, cidade: string, lat: number, lng: number];

const cache = new Map<string, Promise<Farmacia[]>>();

function carregarEstado(uf: string): Promise<Farmacia[]> {
  let dados = cache.get(uf);
  if (!dados) {
    dados = buscarEstado(uf);
    dados.catch(() => cache.delete(uf)); // falhou: a próxima busca tenta de novo
    cache.set(uf, dados);
  }
  return dados;
}

async function buscarEstado(uf: string): Promise<Farmacia[]> {
  const resp = await fetch(`${import.meta.env.BASE_URL}dados/${uf}.json`);
  if (!resp.ok) throw new Error(`Erro ${resp.status} ao carregar ${uf}`);
  const linhas: Linha[] = await resp.json();
  const base = (ESTADOS_BRASIL.indexOf(uf) + 1) * 100_000; // id único entre estados
  return linhas.map(([nome, endereco, bairro, cidade, lat, lng], i) => ({
    id: base + i, nome, endereco, bairro, cidade, uf, lat, lng, telefone: '',
  }));
}

// ponytail: "Todos" e GPS baixam os 27 estados (uns 720 KB comprimidos); separar por região se pesar
async function carregar(uf?: string): Promise<Farmacia[]> {
  return (await Promise.all((uf ? [uf] : ESTADOS_BRASIL).map(carregarEstado))).flat();
}

const contem = (texto: string, termo?: string) => !termo || semAcento(texto).includes(semAcento(termo.trim()));

const unicos = (nomes: string[]) => Array.from(new Set(nomes)).filter(Boolean).sort();

// Maior cidade da base: São Paulo, com 751. O limite só corta buscas pelo estado inteiro.
const LIMITE = 1000;

// ─── Busca por filtros (UF, cidade, bairro) ───────────────────────────────────
export function useFarmacias(uf?: string, cidade?: string, bairro?: string) {
  return useQuery({
    queryKey: ['farmacias', uf, cidade, bairro],
    queryFn: async () =>
      (await carregar(uf))
        .filter((f) => contem(f.cidade, cidade) && contem(f.bairro, bairro))
        .slice(0, LIMITE),
    enabled: !!(uf || cidade || bairro),
  });
}

// ─── Busca por proximidade (lat/lng + raio em km) ─────────────────────────────
export function useFarmaciasProximas(
  lat: number | null,
  lng: number | null,
  raioKm: number = 5
) {
  return useQuery({
    queryKey: ['farmacias-proximas', lat, lng, raioKm],
    queryFn: async () => {
      if (lat === null || lng === null) return [];
      return (await carregar())
        .map((f) => ({ ...f, distancia: haversineKm(lat, lng, f.lat, f.lng) }))
        .filter((f) => f.distancia <= raioKm)
        .sort((a, b) => a.distancia - b.distancia);
    },
    enabled: lat !== null && lng !== null,
    retry: false,            // não tenta de novo em caso de erro — evita loading eterno
    staleTime: 2 * 60 * 1000,
  });
}

// ─── Lista de cidades únicas por UF (para autocomplete) ───────────────────────
export function useCidades(uf?: string) {
  return useQuery({
    queryKey: ['cidades', uf],
    queryFn: async () => unicos((await carregar(uf)).map((f) => f.cidade)),
    enabled: !!uf,            // ← só busca quando UF for selecionada
    staleTime: 10 * 60 * 1000,
  });
}

// ─── Lista de bairros únicos por UF + cidade (para autocomplete) ──────────────
export function useBairros(uf?: string, cidade?: string) {
  return useQuery({
    queryKey: ['bairros', uf, cidade],
    queryFn: async () =>
      unicos((await carregar(uf)).filter((f) => contem(f.cidade, cidade)).map((f) => f.bairro)),
    enabled: !!uf && !!cidade,  // ← só busca quando ambos estiverem preenchidos
    staleTime: 5 * 60 * 1000,
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
/** Fórmula de Haversine — retorna distância em km entre dois pontos GPS */
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}
