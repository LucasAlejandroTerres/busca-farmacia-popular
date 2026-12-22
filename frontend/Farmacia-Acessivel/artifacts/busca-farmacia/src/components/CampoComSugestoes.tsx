import { useId, useState } from "react";
import { semAcento } from "@/lib/utils";

interface CampoComSugestoesProps {
  rotulo: string;
  valor: string;
  opcoes: string[];
  opcional?: boolean;
  onChange: (valor: string) => void;
}

/** Campo de texto que sugere opções ignorando acentos. O datalist do navegador não ignora. */
export function CampoComSugestoes({ rotulo, valor, opcoes, opcional, onChange }: CampoComSugestoesProps) {
  const id = useId();
  const [aberto, setAberto] = useState(false);
  const [destaque, setDestaque] = useState(-1);
  const sugestoes = opcoes.filter((o) => semAcento(o).includes(semAcento(valor)));
  const visivel = aberto && sugestoes.length > 0;

  function escolher(opcao: string) {
    onChange(opcao);
    setAberto(false);
    setDestaque(-1);
  }

  function aoTeclar(e: React.KeyboardEvent) {
    if (e.key === "Escape") return setAberto(false);
    if (e.key === "Enter" && visivel && destaque >= 0) {
      e.preventDefault();
      return escolher(sugestoes[destaque]);
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    setAberto(true);
    const proximo = Math.min(Math.max(destaque + (e.key === "ArrowDown" ? 1 : -1), 0), sugestoes.length - 1);
    setDestaque(proximo);
    document.getElementById(`${id}-${proximo}`)?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700 mb-1.5">
        {rotulo} {opcional && <span className="font-normal text-gray-500">(opcional)</span>}
      </label>
      <input
        id={id}
        value={valor}
        required={!opcional}
        onChange={(e) => { onChange(e.target.value); setAberto(true); setDestaque(-1); }}
        onFocus={() => setAberto(true)}
        onBlur={() => setAberto(false)}
        onKeyDown={aoTeclar}
        placeholder="Digite ou escolha"
        autoComplete="off"
        role="combobox"
        aria-expanded={visivel}
        aria-controls={`${id}-lista`}
        aria-activedescendant={visivel && destaque >= 0 ? `${id}-${destaque}` : undefined}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-green-600"
      />
      {visivel && (
        <ul id={`${id}-lista`} role="listbox" className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg mt-1 shadow-lg max-h-52 overflow-y-auto">
          {sugestoes.map((opcao, i) => (
            <li
              key={opcao}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === destaque}
              onMouseDown={(e) => { e.preventDefault(); escolher(opcao); }}
              className={`px-4 py-2.5 text-sm capitalize cursor-pointer hover:bg-green-50 ${i === destaque ? "bg-green-100" : ""}`}
            >
              {opcao.toLowerCase()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
