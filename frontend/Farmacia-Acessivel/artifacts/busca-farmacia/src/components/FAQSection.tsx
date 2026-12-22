import { Store, FileText, CheckSquare } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const STEPS = [
  {
    icon: Store,
    title: "Vá a uma farmácia credenciada",
    desc: "Procure pelo adesivo \"Aqui Tem Farmácia Popular\" ou use o mapa acima.",
  },
  {
    icon: FileText,
    title: "Leve a receita",
    desc: "A receita deve estar dentro da validade (180 dias para medicamentos em geral, ou 1 ano para anticoncepcionais e fraldas).",
  },
  {
    icon: CheckSquare,
    title: "Leve um documento",
    desc: "Um documento oficial com foto e o seu CPF. Não é necessário ter cadastro prévio no SUS.",
  },
];

const FAQ_ITEMS: { id: string; pergunta: string; resposta: React.ReactNode }[] = [
  {
    id: "q4",
    pergunta: "Os medicamentos são realmente de graça?",
    resposta: (
      <>
        Sim. Desde fevereiro de 2025, o programa tem <strong>gratuidade em todos os 41 itens da lista</strong>. Isso inclui medicamentos para tratar colesterol, glaucoma e rinite, além de fraldas geriátricas. O paciente não paga mais nenhuma parte do preço.
      </>
    ),
  },
  {
    id: "q_menstrual",
    pergunta: "Como retirar absorventes (Dignidade Menstrual)?",
    resposta: (
      <div className="space-y-3">
        <p>Destinado a pessoas de 10 a 49 anos inscritas no Cadastro Único (CadÚnico). O benefício é voltado para famílias com renda mensal de até meio salário-mínimo por pessoa, além de estudantes da rede pública e pessoas em situação de rua.</p>
        <div className="bg-green-50 p-4 rounded-xl border border-green-100 text-[15px]">
          <strong className="block text-green-800 mb-2 font-bold uppercase tracking-wide text-xs">O que você precisa fazer:</strong>
          <ul className="space-y-2 text-gray-700">
            <li className="flex gap-2">
              <span className="text-green-600 font-bold">1.</span>
              <span>Acesse o app ou site <strong>Meu SUS Digital</strong>.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-green-600 font-bold">2.</span>
              <span>Gere sua <strong>"Autorização do Programa Dignidade Menstrual"</strong> (válida por 180 dias).</span>
            </li>
            <li className="flex gap-2">
              <span className="text-green-600 font-bold">3.</span>
              <span>Leve a autorização (celular ou impressa) e seu documento com foto à farmácia credenciada.</span>
            </li>
          </ul>
        </div>
        <p className="text-xs text-gray-600 font-medium">* Cada pessoa tem direito a 40 absorventes a cada 56 dias.</p>
      </div>
    ),
  },
  {
    id: "q_fraldas",
    pergunta: "Quem pode pegar fraldas geriátricas?",
    resposta: (
      <>
        O beneficiário deve ter <strong>idade igual ou superior a 60 anos</strong> ou ser pessoa com deficiência. É obrigatório apresentar uma prescrição médica que contenha o <strong>CID (Classificação Internacional de Doenças)</strong> e a justificativa para o uso.
      </>
    ),
  },
  {
    id: "q5",
    pergunta: "Outra pessoa pode retirar para mim?",
    resposta: (
      <>
        Sim. O representante deve levar o <strong>documento oficial com foto e CPF do paciente</strong>, além do seu próprio documento e uma procuração ou documento legal que comprove a representação (necessário para casos de pacientes acamados ou impossibilitados).
      </>
    ),
  },
  {
    id: "q6",
    pergunta: "Posso usar receita de médico particular?",
    resposta:
      "Sim. O Farmácia Popular aceita receitas tanto do SUS quanto de médicos e clínicas particulares (convênios), desde que a receita esteja assinada, carimbada e dentro do prazo de validade.",
  }
];

export function FAQSection() {
  return (
    <section id="duvidas" className="py-20 px-4 bg-white border-t border-gray-100">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Como retirar seus medicamentos?
          </h2>
          <p className="text-gray-600 text-lg">
            Você precisa de uma receita válida e de um documento com foto.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {STEPS.map(({ icon: Icone, title, desc }, i) => (
            <li key={title}>
              <Icone className="w-8 h-8 text-green-700 mb-3" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">{i + 1}. {title}</h3>
              <p className="text-gray-600 leading-relaxed">{desc}</p>
            </li>
          ))}
        </ol>

        <div className="max-w-3xl">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Dúvidas comuns</h3>
          <Accordion type="single" collapsible className="space-y-3">
            {FAQ_ITEMS.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="rounded-xl border border-gray-200 px-6"
              >
                <AccordionTrigger className="text-left text-[17px] font-bold text-gray-800 py-5 hover:text-green-700 hover:no-underline">
                  {item.pergunta}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 text-base leading-relaxed pb-6">
                  {item.resposta}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
