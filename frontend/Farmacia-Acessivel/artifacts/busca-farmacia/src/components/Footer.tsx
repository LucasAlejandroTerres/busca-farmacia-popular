import { ExternalLink } from "lucide-react";
import atualizacao from "@/data/atualizacao.json";
import { SobreProjeto } from "./SobreProjeto";

const FONTE = "https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular";

export function Footer() {
  const data = atualizacao.conferido_em.split("-").reverse().join("/");
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 px-4 text-sm">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
        <div className="space-y-1">
          <p className="text-base font-medium text-gray-100">Busca Farmácia Popular</p>
          <p>
            Lista conferida em {data}: {atualizacao.no_mapa.toLocaleString("pt-BR")} farmácias no mapa.
          </p>
          <a href={FONTE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-green-400 hover:text-green-300">
            Fonte: Ministério da Saúde <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <SobreProjeto>
          <button className="text-green-400 hover:text-green-300 underline underline-offset-4">Sobre o projeto</button>
        </SobreProjeto>
      </div>
    </footer>
  );
}
