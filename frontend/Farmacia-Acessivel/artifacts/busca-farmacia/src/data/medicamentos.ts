export type CategoriaRemedio =
  | "Asma"
  | "Diabetes"
  | "Hipertensão"
  | "Anticoncepção"
  | "Osteoporose"
  | "Dislipidemia"
  | "Doença de Parkinson"
  | "Glaucoma"
  | "Rinite"
  | "Diabetes Mellitus + Doença Cardiovascular"
  | "Dignidade e Bem-Estar";

export interface Medicamento {
  principioAtivo: string;
  categoria: CategoriaRemedio;
  nomesComerciais: string[];
}

export const MEDICAMENTOS: Medicamento[] = [
  { categoria: "Asma", principioAtivo: "brometo de ipratrópio 0,02mg", nomesComerciais: ["Atrovent"] },
  { categoria: "Asma", principioAtivo: "brometo de ipratrópio 0,25mg", nomesComerciais: ["Atrovent"] },
  { categoria: "Asma", principioAtivo: "dipropionato de beclometasona 200mcg", nomesComerciais: ["Clenil", "Beclosol"] },
  { categoria: "Asma", principioAtivo: "dipropionato de beclometasona 250mcg", nomesComerciais: ["Clenil", "Beclosol"] },
  { categoria: "Asma", principioAtivo: "dipropionato de beclometasona 50mcg", nomesComerciais: ["Clenil", "Beclosol"] },
  { categoria: "Asma", principioAtivo: "sulfato de salbutamol 100mcg", nomesComerciais: ["Aerolin"] },
  { categoria: "Asma", principioAtivo: "sulfato de salbutamol 5mg", nomesComerciais: ["Aerolin"] },
  { categoria: "Diabetes", principioAtivo: "cloridrato de metformina 500mg", nomesComerciais: ["Glifage", "Dimefor"] },
  { categoria: "Diabetes", principioAtivo: "cloridrato de metformina 500mg - ação prolongada", nomesComerciais: ["Glifage XR"] },
  { categoria: "Diabetes", principioAtivo: "cloridrato de metformina 850mg", nomesComerciais: ["Glifage", "Dimefor"] },
  { categoria: "Diabetes", principioAtivo: "glibenclamida 5mg", nomesComerciais: ["Daonil"] },
  { categoria: "Diabetes", principioAtivo: "insulina humana regular 100ui/ml", nomesComerciais: ["Novolin R", "Humulin R"] },
  { categoria: "Diabetes", principioAtivo: "insulina humana 100ui/ml", nomesComerciais: ["Novolin N", "Humulin N"] },
  { categoria: "Hipertensão", principioAtivo: "atenolol 25mg", nomesComerciais: ["Atenol", "Angipress"] },
  { categoria: "Hipertensão", principioAtivo: "besilato de anlodipino 5mg", nomesComerciais: ["Pressat", "Cordil"] },
  { categoria: "Hipertensão", principioAtivo: "captopril 25mg", nomesComerciais: ["Capoten"] },
  { categoria: "Hipertensão", principioAtivo: "cloridrato de propranolol 40mg", nomesComerciais: ["Inderal"] },
  { categoria: "Hipertensão", principioAtivo: "hidroclorotiazida 25mg", nomesComerciais: ["Diurix", "Clorana"] },
  { categoria: "Hipertensão", principioAtivo: "losartana potássica 50mg", nomesComerciais: ["Aradois", "Cozaar", "Corus"] },
  { categoria: "Hipertensão", principioAtivo: "maleato de enalapril 10mg", nomesComerciais: ["Renitec", "Enalal"] },
  { categoria: "Hipertensão", principioAtivo: "espironolactona 25mg", nomesComerciais: ["Aldactone"] },
  { categoria: "Hipertensão", principioAtivo: "furosemida 40mg", nomesComerciais: ["Lasix"] },
  { categoria: "Hipertensão", principioAtivo: "succinato de metoprolol 25mg", nomesComerciais: ["Selozok"] },
  { categoria: "Anticoncepção", principioAtivo: "acetato de medroxiprogesterona 150mg", nomesComerciais: ["Depo-Provera"] },
  { categoria: "Anticoncepção", principioAtivo: "etinilestradiol 0,03mg + levonorgestrel 0,15mg", nomesComerciais: ["Microvlar", "Ciclo 21"] },
  { categoria: "Anticoncepção", principioAtivo: "noretisterona 0,35mg", nomesComerciais: ["Micronor"] },
  { categoria: "Anticoncepção", principioAtivo: "valerato de estradiol 5mg + enantato de noretisterona 50mg", nomesComerciais: ["Mesigyna"] },
  { categoria: "Osteoporose", principioAtivo: "alendronato de sódio 70mg", nomesComerciais: ["Fosamax", "Osteoform"] },
  { categoria: "Dislipidemia", principioAtivo: "sinvastatina 10mg", nomesComerciais: ["Zocor", "Sinvascor"] },
  { categoria: "Dislipidemia", principioAtivo: "sinvastatina 20mg", nomesComerciais: ["Zocor", "Sinvascor"] },
  { categoria: "Dislipidemia", principioAtivo: "sinvastatina 40mg", nomesComerciais: ["Zocor", "Sinvascor"] },
  { categoria: "Doença de Parkinson", principioAtivo: "carbidopa 25mg + levodopa 250mg", nomesComerciais: ["Parkidopa"] },
  { categoria: "Doença de Parkinson", principioAtivo: "cloridrato de benserazida 25mg + levodopa 100mg", nomesComerciais: ["Prolopa"] },
  { categoria: "Glaucoma", principioAtivo: "maleato de timolol 2,5mg", nomesComerciais: ["Timoptol"] },
  { categoria: "Glaucoma", principioAtivo: "maleato de timolol 5mg", nomesComerciais: ["Timoptol"] },
  { categoria: "Rinite", principioAtivo: "budesonida 32mcg", nomesComerciais: ["Busonid", "Noex"] },
  { categoria: "Rinite", principioAtivo: "budesonida 50mcg", nomesComerciais: ["Busonid", "Noex"] },
  { categoria: "Rinite", principioAtivo: "dipropionato de beclometasona 50mcg/dose", nomesComerciais: ["Clenil", "Beclosol"] },
  { categoria: "Diabetes Mellitus + Doença Cardiovascular", principioAtivo: "dapagliflozina 10mg", nomesComerciais: ["Forxiga"] },
  { categoria: "Dignidade e Bem-Estar", principioAtivo: "absorvente higiênico", nomesComerciais: ["Sempre Livre", "Intimus"] },
  { categoria: "Dignidade e Bem-Estar", principioAtivo: "fralda geriátrica", nomesComerciais: ["BigFral", "Plenitud"] },
];
