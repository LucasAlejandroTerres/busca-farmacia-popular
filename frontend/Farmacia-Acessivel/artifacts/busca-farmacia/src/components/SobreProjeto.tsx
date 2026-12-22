import { Github, Linkedin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function SobreProjeto({ children }: { children: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg rounded-2xl" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">Sobre o projeto</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-gray-700 text-base leading-relaxed">
          <p>
            Sou Lucas Alejandro Terres. Fiz este site porque comprava todo mês um remédio que podia pegar de
            graça, e o site do governo não mostrava no mapa quais farmácias ficavam perto de mim.
          </p>
          <p>
            Os endereços vêm da lista oficial do Ministério da Saúde, conferida todo mês. O projeto é
            independente e não tem vínculo com o governo.
          </p>
          <div className="flex gap-3 pt-2">
            <a href="https://github.com/LucasAlejandroTerres/busca-farmacia-popular" target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-3 font-semibold hover:bg-gray-50">
              <Github className="w-5 h-5" /> GitHub
            </a>
            <a href="https://www.linkedin.com/in/lucasalejandroterres/" target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-3 font-semibold hover:bg-gray-50">
              <Linkedin className="w-5 h-5" /> LinkedIn
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
