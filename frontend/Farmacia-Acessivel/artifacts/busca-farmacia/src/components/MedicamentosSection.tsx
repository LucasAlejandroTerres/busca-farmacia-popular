import { useState } from "react";
import { Search } from "lucide-react";
import { MEDICAMENTOS } from "@/data/medicamentos";
import { semAcento } from "@/lib/utils";

const CATEGORIAS = [...new Set(MEDICAMENTOS.map((m) => m.categoria))].sort((a, b) => a.localeCompare(b));
const ITENS_INICIAIS = 8;

export function MedicamentosSection() {
  const [categoria, setCategoria] = useState("");
  const [busca, setBusca] = useState("");
  const [verTodos, setVerTodos] = useState(false);

  const termo = semAcento(busca.trim());
  const achados = MEDICAMENTOS.filter(
    (m) =>
      (!categoria || m.categoria === categoria) &&
      [m.principioAtivo, ...m.nomesComerciais].some((nome) => semAcento(nome).includes(termo)),
  );
  const filtrando = termo !== "" || categoria !== "";
  const visiveis = filtrando || verTodos ? achados : achados.slice(0, ITENS_INICIAIS);

  return (
    <section id="medicamentos" className="py-16 px-4 bg-gray-50 border-y border-gray-200">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">O que é de graça</h2>
        <p className="text-gray-600 text-lg mb-6">Procure pelo princípio ativo ou pelo nome comercial.</p>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Metformina, Glifage, losartana"
              aria-label="Nome do medicamento"
              className="w-full pl-11 pr-4 py-3 text-base rounded-lg bg-white border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            aria-label="Categoria"
            className="sm:w-64 py-3 px-3 text-base bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            <option value="">Todas as categorias</option>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        {achados.length === 0 ? (
          <p role="status" className="text-gray-700">
            Nenhum item com esse nome na lista. Tente o princípio ativo, que vem na receita ou na caixa.
          </p>
        ) : (
          <ul className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-200">
            {visiveis.map((m) => (
              <li key={m.categoria + m.principioAtivo} className="p-4 sm:flex sm:justify-between sm:gap-6">
                <div>
                  <p className="font-semibold text-gray-900 first-letter:uppercase">{m.principioAtivo}</p>
                  <p className="text-sm text-gray-600">Marcas: {m.nomesComerciais.join(", ")}</p>
                </div>
                <p className="text-sm text-gray-600 sm:text-right shrink-0 sm:max-w-52">{m.categoria}</p>
              </li>
            ))}
          </ul>
        )}

        {visiveis.length < achados.length && (
          <button onClick={() => setVerTodos(true)} className="mt-4 font-semibold text-green-800 hover:underline underline-offset-4">
            Ver os {achados.length} itens
          </button>
        )}
      </div>
    </section>
  );
}
