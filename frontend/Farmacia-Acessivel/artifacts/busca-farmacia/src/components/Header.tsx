import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { SobreProjeto } from "./SobreProjeto";

const LINKS = [
  { label: "Buscar", id: "buscar" },
  { label: "Medicamentos", id: "medicamentos" },
  { label: "Como retirar", id: "duvidas" },
];

function LogoFarmacia({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className={className}>
      <g transform="rotate(-45 50 50)">
        <path d="M 25 30 h 50 a 20 20 0 0 1 0 40 h -50 a 20 20 0 0 1 0 -40 z" fill="#fbbf24" />
        <path d="M 25 30 h 25 v 40 h -25 a 20 20 0 0 1 0 -40 z" fill="#16a34a" />
        <line x1="50" y1="30" x2="50" y2="70" stroke="#ffffff" strokeWidth="3"/>
      </g>
    </svg>
  );
}

/** Última seção cujo topo já passou pelo cabeçalho. */
function useSecaoAtiva() {
  const [ativa, setAtiva] = useState("");
  useEffect(() => {
    const atualizar = () => {
      const passou = LINKS.filter(({ id }) => {
        const secao = document.getElementById(id);
        return secao && secao.offsetTop <= window.scrollY + 180;
      });
      setAtiva(passou.at(-1)?.id ?? "");
    };
    window.addEventListener("scroll", atualizar, { passive: true });
    atualizar();
    return () => window.removeEventListener("scroll", atualizar);
  }, []);
  return ativa;
}

export function Header() {
  const [menuAberto, setMenuAberto] = useState(false);
  const ativa = useSecaoAtiva();

  const itens = (classe: string) => (
    <>
      {LINKS.map(({ label, id }) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={() => setMenuAberto(false)}
          className={`${classe} ${ativa === id ? "bg-green-100 text-green-800" : "text-gray-600 hover:bg-green-50"}`}
        >
          {label}
        </a>
      ))}
      <SobreProjeto>
        <button className={`${classe} text-left text-gray-600 hover:bg-green-50`}>Sobre</button>
      </SobreProjeto>
    </>
  );

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2.5">
          <LogoFarmacia />
          <span className="text-xl md:text-2xl font-extrabold tracking-tight text-gray-900 leading-none">
            Busca<span className="text-green-700">Farmácia</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-2">
          {itens("px-4 py-2 font-semibold text-base rounded-lg transition-colors")}
        </nav>

        <button
          className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          onClick={() => setMenuAberto(!menuAberto)}
          aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuAberto}
        >
          {menuAberto ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {menuAberto && (
        <nav className="md:hidden bg-white border-t border-gray-200 px-4 py-3 flex flex-col gap-1 shadow-lg">
          {itens("font-semibold text-lg py-3 px-3 rounded-lg")}
        </nav>
      )}
    </header>
  );
}
