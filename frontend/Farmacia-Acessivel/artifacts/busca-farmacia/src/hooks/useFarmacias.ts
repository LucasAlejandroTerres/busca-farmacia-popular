import { useQuery } from "@tanstack/react-query";
import { semAcento } from "@/lib/utils";

export interface Farmacia {
  id: string;
  nome: string;
  endereco: string;
  bairro: string;
  cidade: string;
  uf: string;
  lat: number;
  lng: number;
  distancia?: number;
}

export interface Filtro {
  uf: string;
  cidade: string;
  bairro: string;
}

export const ESTADOS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

export const RAIO_KM = 5;
const LIMITE_MAPA = 1000; // acima disso o mapa trava; só acontece em buscas pelo estado inteiro
const MAIS_PROXIMAS = 5;

// Arquivos gerados por etl/gerar_json.py
type Linha = [nome: string, endereco: string, bairro: string, cidade: string, lat: number, lng: number];

const cache = new Map<string, Promise<Farmacia[]>>();

function carregarEstado(uf: string): Promise<Farmacia[]> {
  let dados = cache.get(uf);
  if (!dados) {
    dados = buscarEstado(uf);
    dados.catch(() => cache.delete(uf)); // se falhar, a próxima busca tenta de novo
    cache.set(uf, dados);
  }
  return dados;
}

async function buscarEstado(uf: string): Promise<Farmacia[]> {
  const resp = await fetch(`${import.meta.env.BASE_URL}dados/${uf}.json`);
  if (!resp.ok) throw new Error(`Erro ${resp.status} ao carregar ${uf}`);
  const linhas: Linha[] = await resp.json();
  return linhas.map(([nome, endereco, bairro, cidade, lat, lng], i) => ({
    id: `${uf}${i}`, nome, endereco, bairro, cidade, uf, lat, lng,
  }));
}

// Sem estado, baixa os 27 arquivos (uns 720 KB comprimidos).
async function carregar(uf: string): Promise<Farmacia[]> {
  return (await Promise.all((uf ? [uf] : ESTADOS).map(carregarEstado))).flat();
}

/** Nome exato quando ele existe ("São José" não traz "São José dos Pinhais"); senão, parte do nome. */
export function filtrar(farmacias: Farmacia[], campo: "cidade" | "bairro", texto: string): Farmacia[] {
  const termo = semAcento(texto.trim());
  if (!termo) return farmacias;
  const exatas = farmacias.filter((f) => semAcento(f[campo]) === termo);
  return exatas.length ? exatas : farmacias.filter((f) => semAcento(f[campo]).includes(termo));
}

const nomesUnicos = (nomes: string[]) => [...new Set(nomes)].filter(Boolean).sort();

export function useFarmacias(filtro: Filtro | null) {
  return useQuery({
    queryKey: ["farmacias", filtro],
    queryFn: async () => {
      const { uf, cidade, bairro } = filtro!;
      const achadas = filtrar(filtrar(await carregar(uf), "cidade", cidade), "bairro", bairro);
      return { total: achadas.length, farmacias: achadas.slice(0, LIMITE_MAPA) };
    },
    enabled: filtro !== null,
  });
}

/** Farmácias no raio. Se não houver nenhuma, as mais próximas, a qualquer distância. */
export function useFarmaciasProximas(local: { lat: number; lng: number } | null) {
  return useQuery({
    queryKey: ["proximas", local?.lat, local?.lng],
    queryFn: async () => {
      const ordenadas = (await carregar(""))
        .map((f) => ({ ...f, distancia: distanciaKm(local!, f) }))
        .sort((a, b) => a.distancia - b.distancia);
      const noRaio = ordenadas.filter((f) => f.distancia <= RAIO_KM);
      return { noRaio: noRaio.length > 0, farmacias: noRaio.length ? noRaio : ordenadas.slice(0, MAIS_PROXIMAS) };
    },
    enabled: local !== null,
  });
}

export function useCidades(uf: string) {
  return useQuery({
    queryKey: ["cidades", uf],
    queryFn: async () => nomesUnicos((await carregar(uf)).map((f) => f.cidade)),
    enabled: !!uf,
  });
}

export function useBairros(uf: string, cidade: string) {
  return useQuery({
    queryKey: ["bairros", uf, cidade],
    queryFn: async () => nomesUnicos(filtrar(await carregar(uf), "cidade", cidade).map((f) => f.bairro)),
    enabled: !!uf && !!cidade,
  });
}

type Ponto = { lat: number; lng: number };

/** Distância em linha reta (Haversine), com uma casa decimal. */
export function distanciaKm(a: Ponto, b: Ponto): number {
  const rad = (graus: number) => (graus * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 10) / 10;
}
