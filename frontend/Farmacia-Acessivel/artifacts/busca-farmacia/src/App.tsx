import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { BuscaSection } from "@/components/BuscaSection";
import { MedicamentosSection } from "@/components/MedicamentosSection";
import { FAQSection } from "@/components/FAQSection";
import { Footer } from "@/components/Footer";

// Os dados são arquivos estáticos: não mudam enquanto a página está aberta.
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity, retry: 1, refetchOnWindowFocus: false } },
});

export default function App() {
  const [local, setLocal] = useState<{ lat: number; lng: number } | null>(null);
  const [localizando, setLocalizando] = useState(false);
  const [semLocal, setSemLocal] = useState(false);

  function usarLocalizacao() {
    const falhou = () => {
      setLocalizando(false);
      setSemLocal(true);
    };
    setSemLocal(false);
    if (!navigator.geolocation) return falhou();
    setLocalizando(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocal({ lat: coords.latitude, lng: coords.longitude });
        setLocalizando(false);
        document.getElementById("mapa")?.scrollIntoView({ behavior: "smooth" });
      },
      falhou,
      { timeout: 10000, enableHighAccuracy: true },
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-white">
        <Header />
        <main className="pt-16">
          <HeroSection onUsarLocalizacao={usarLocalizacao} localizando={localizando} semLocal={semLocal} />
          <BuscaSection local={local} />
          <MedicamentosSection />
          <FAQSection />
        </main>
        <Footer />
      </div>
    </QueryClientProvider>
  );
}
