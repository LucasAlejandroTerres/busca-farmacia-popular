import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { MapView } from "./MapView";
import { FarmaciaCard } from "./FarmaciaCard";
import { CampoComSugestoes } from "./CampoComSugestoes";
import {
  ESTADOS, RAIO_KM, useBairros, useCidades, useFarmacias, useFarmaciasProximas, type Filtro,
} from "@/hooks/useFarmacias";

const CARDS_INICIAIS = 3;
const CARDS_POR_VEZ = 6;

const contar = (n: number) => `${n.toLocaleString("pt-BR")} ${n === 1 ? "farmácia" : "farmácias"}`;

export function BuscaSection({ local }: { local: { lat: number; lng: number } | null }) {
  const [uf, setUf] = useState("PR");
  const [cidade, setCidade] = useState("");
  const [bairro, setBairro] = useState("");
  const [filtro, setFiltro] = useState<Filtro | null>(null);
  const [modo, setModo] = useState<"gps" | "filtro" | null>(null);
  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [limite, setLimite] = useState(CARDS_INICIAIS);
  const mapaRef = useRef<HTMLDivElement>(null);

  const { data: cidades = [] } = useCidades(uf);
  const { data: bairros = [] } = useBairros(uf, cidade);
  const porFiltro = useFarmacias(filtro);
  const porLocal = useFarmaciasProximas(local);

  function mostrar(novoModo: "gps" | "filtro") {
    setModo(novoModo);
    setSelecionada(null);
    setLimite(CARDS_INICIAIS);
  }

  // Cada clique em "Usar minha localização" cria um objeto novo e volta para o modo GPS.
  useEffect(() => {
    if (local) mostrar("gps");
  }, [local]);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    setFiltro({ uf, cidade, bairro });
    mostrar("filtro");
  }

  function verNoMapa(id: string) {
    setSelecionada(id);
    mapaRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  const consulta = modo === "gps" ? porLocal : porFiltro;
  const carregando = modo !== null && consulta.isLoading;
  const farmacias = (modo && consulta.data?.farmacias) || [];
  const restantes = farmacias.length - limite;

  function resumo() {
    if (!modo) return "Escolha o estado e a cidade, ou use sua localização, para ver as farmácias.";
    if (carregando) return "Buscando farmácias...";
    if (consulta.error) return "Não deu para carregar a lista. Confira sua conexão e tente de novo.";
    if (modo === "gps") {
      return porLocal.data?.noRaio
        ? `${contar(farmacias.length)} a até ${RAIO_KM} km de você.`
        : `Nenhuma farmácia a até ${RAIO_KM} km. Estas são as mais próximas.`;
    }
    const total = porFiltro.data?.total ?? 0;
    if (total === 0) return "Nenhuma farmácia encontrada. Confira o nome da cidade e do bairro.";
    if (total > farmacias.length) {
      return `${contar(total)}. O mapa mostra ${farmacias.length.toLocaleString("pt-BR")}; escolha uma cidade para ver todas.`;
    }
    return `${contar(total)}.`;
  }

  return (
    <section id="buscar" className="py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-6">Buscar por cidade</h2>

        <div className="flex flex-col lg:flex-row gap-6">
          <form onSubmit={buscar} className="lg:w-72 shrink-0 self-start w-full bg-gray-50 rounded-xl border border-gray-200 p-5 space-y-4">
            <div>
              <label htmlFor="uf" className="block text-sm font-semibold text-gray-700 mb-1.5">Estado</label>
              <select
                id="uf"
                value={uf}
                onChange={(e) => { setUf(e.target.value); setCidade(""); setBairro(""); }}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-green-600"
              >
                <option value="">Todos</option>
                {ESTADOS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <CampoComSugestoes
              rotulo="Cidade" valor={cidade} opcoes={cidades} opcional={!!uf}
              onChange={(v) => { setCidade(v); setBairro(""); }}
            />
            <CampoComSugestoes rotulo="Bairro" valor={bairro} opcoes={bairros} opcional onChange={setBairro} />
            <button type="submit" className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold text-lg py-3 rounded-lg">
              <Search className="w-5 h-5" />
              Buscar
            </button>
          </form>

          <div className="flex-1 min-w-0 space-y-4">
            <div id="mapa" ref={mapaRef} className="scroll-mt-24">
              <MapView
                farmacias={farmacias}
                selecionada={selecionada}
                local={modo === "gps" ? local : null}
                enquadrarTodas={modo === "filtro" || porLocal.data?.noRaio === false}
                carregando={carregando}
              />
            </div>

            <p role="status" className={consulta.error && modo ? "text-red-700" : "text-gray-700"}>{resumo()}</p>

            {farmacias.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {farmacias.slice(0, limite).map((f) => (
                  <FarmaciaCard key={f.id} farmacia={f} selecionada={selecionada === f.id} onVerNoMapa={() => verNoMapa(f.id)} />
                ))}
              </div>
            )}

            {restantes > 0 && (
              <button
                onClick={() => setLimite(limite + CARDS_POR_VEZ)}
                className="w-full py-2.5 rounded-lg border border-green-700 text-green-800 font-semibold hover:bg-green-50"
              >
                Ver mais {Math.min(restantes, CARDS_POR_VEZ)} de {restantes.toLocaleString("pt-BR")}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
