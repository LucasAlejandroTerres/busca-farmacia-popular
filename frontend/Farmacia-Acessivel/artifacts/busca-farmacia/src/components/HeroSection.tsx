import { MapPin, Loader2 } from "lucide-react";

interface HeroSectionProps {
  onUsarLocalizacao: () => void;
  localizando: boolean;
  semLocal: boolean;
}

export function HeroSection({ onUsarLocalizacao, localizando, semLocal }: HeroSectionProps) {
  const Icone = localizando ? Loader2 : MapPin;
  return (
    <section className="bg-green-50 pt-20 pb-12 px-4 text-center">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
          Farmácias do <span className="text-green-700">Farmácia Popular</span> perto de você
        </h1>
        <p className="text-xl text-gray-600 mb-8 leading-relaxed">
          Veja no mapa onde retirar remédios, fraldas e absorventes de graça.
        </p>
        <button
          className="inline-flex items-center justify-center bg-green-700 hover:bg-green-800 text-white text-xl font-bold py-4 px-8 disabled:opacity-60 rounded-xl w-full sm:w-auto"
          onClick={onUsarLocalizacao}
          disabled={localizando}
        >
          <Icone className={`w-6 h-6 mr-2 ${localizando ? "animate-spin" : ""}`} />
          {localizando ? "Buscando sua localização..." : "Usar minha localização"}
        </button>
        {semLocal ? (
          <p role="alert" className="mt-4 text-red-700 text-base">
            Não deu para pegar sua localização. Escolha o estado e a cidade abaixo.
          </p>
        ) : (
          <p className="mt-4 text-gray-600 text-base">ou procure pela cidade abaixo</p>
        )}
      </div>
    </section>
  );
}
