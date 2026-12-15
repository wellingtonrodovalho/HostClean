import React from 'react';
import {
  BookOpen,
  Wind,
  Droplets,
  BedDouble,
  Sun,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  Package,
  Shirt,
  UtensilsCrossed,
  Bath,
  Tv,
  Sparkles,
  FileCheck,
} from 'lucide-react';

export type JumpTarget =
  | { type: 'section'; sectionId: 'pre-cleaning' | 'damage' | 'inventory' | 'linen' | 'rooms' | 'finalize' }
  | { type: 'room'; roomId: string };

interface InstructionsSectionProps {
  totalChecklistItems: number;
  okChecklistItems: number;
  completionPercentage: number;
  onJumpToChecklist: (target?: JumpTarget) => void;
}

export const InstructionsSection: React.FC<InstructionsSectionProps> = ({
  totalChecklistItems,
  okChecklistItems,
  completionPercentage,
  onJumpToChecklist,
}) => {
  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Roteiro Operacional Padrão · 5 Etapas</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-1.5">
              Ordem e Instruções de Limpeza
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed max-w-2xl">
              Siga esta sequência do início ao fim para ganhar tempo de ação dos produtos, evitar retrabalho nos pisos e garantir o padrão completo do checklist HostClean.
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 mt-3 tabular-nums">
              <span>Progresso atual: {completionPercentage}%</span>
              <span aria-hidden="true">·</span>
              <span>
                {okChecklistItems} de {totalChecklistItems} itens verificados
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onJumpToChecklist()}
            className="w-full sm:w-auto shrink-0 min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-all active:scale-95 whitespace-nowrap shadow-sm"
          >
            <span>Ir para o Checklist</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* Step 1 */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0 tabular-nums">
            01
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              01. Abertura, Inspeção e Retirada (Pré-limpeza)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Antes de aplicar qualquer produto, prepare o terreno:
            </p>
          </div>
        </div>

        <ul className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <li className="flex items-start gap-2.5">
            <Wind className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
            <p>
              <strong className="text-slate-900">Ventilação:</strong> Abra todas as janelas e portas de varanda para arejar o imóvel.
            </p>
          </li>
          <li className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-1" />
            <p>
              <strong className="text-slate-900">Inspeção Rápida (Avarias e Estoque):</strong> Dê uma volta geral para identificar danos deixados pelo hóspede anterior (se houver, registre imediatamente na aba <em>Relatório de Avarias</em> com foto) e verifique o que falta repor de suprimentos (papel higiênico, sabonete, café, etc.).
            </p>
          </li>
          <li className="flex items-start gap-2.5">
            <Shirt className="w-4 h-4 text-purple-600 shrink-0 mt-1" />
            <p>
              <strong className="text-slate-900">Recolha Geral:</strong> Retire todos os lixos (banheiros, cozinha e quartos) e recolha toda a roupa de cama, toalhas e panos de prato usados, separando o que vai para a lavanderia e conferindo se há manchas.
            </p>
          </li>
        </ul>

        <div className="pt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onJumpToChecklist({ type: 'section', sectionId: 'damage' })}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span>Relatório de Avarias</span>
          </button>
          <button
            type="button"
            onClick={() => onJumpToChecklist({ type: 'section', sectionId: 'inventory' })}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Package className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Conferir Estoque</span>
          </button>
          <button
            type="button"
            onClick={() => onJumpToChecklist({ type: 'section', sectionId: 'linen' })}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Shirt className="w-3.5 h-3.5 text-purple-600 shrink-0" />
            <span>Controle de Enxoval</span>
          </button>
        </div>
      </section>

      {/* Step 2 */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0 tabular-nums">
            02
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              02. Áreas Molhadas e Pesadas (Cozinha e Banheiros)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Comece pelos ambientes que exigem maior tempo de ação química e deixam o piso molhado por último:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-50/90 rounded-xl p-4 border border-slate-200/70 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Cozinha e Área de Refeições</span>
              </h3>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed list-disc pl-4">
              <li>Esvazie e higienize a geladeira e o micro-ondas por dentro e por fora.</li>
              <li>
                Aplique desengordurante no fogão/cooktop e forno (deixe agir enquanto limpa bancadas, armários, eletrodomésticos menores e louças).
              </li>
              <li>Finalize a pia, torneira, lixeira (com saco novo) e deixe o piso por último.</li>
            </ul>
            <button
              type="button"
              onClick={() => onJumpToChecklist({ type: 'room', roomId: 'room-cozinha' })}
              className="mt-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>Abrir checklist da Cozinha</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          <div className="bg-slate-50/90 rounded-xl p-4 border border-slate-200/70 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Bath className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Banheiros e Lavabos</span>
              </h3>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed list-disc pl-4">
              <li>Aplique produto sanitário no vaso sanitário e deixe agir.</li>
              <li>Lave o box (vidros e azulejos), nichos e ralos.</li>
              <li>Higienize a bancada, pia, torneira e espelho.</li>
              <li>
                Esfregue e finalize o vaso sanitário, lave o piso, seque bem e reponha os amenities (papel higiênico, sabonete, tapete).
              </li>
            </ul>
            <button
              type="button"
              onClick={() => onJumpToChecklist({ type: 'room', roomId: 'room-banheiros' })}
              className="mt-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>Abrir checklist de Banheiros</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* Step 3 */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0 tabular-nums">
            03
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              03. Áreas Secas (Quartos e Sala de Estar/Jantar)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Com a cozinha e os banheiros prontos, passe para os ambientes sociais e íntimos, sempre seguindo a regra de cima para baixo (do teto/móveis altos para o chão):
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-50/90 rounded-xl p-4 border border-slate-200/70 space-y-2.5">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Quartos e Suítes</span>
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed list-disc pl-4">
              <li>Tire o pó de móveis, cabeceiras, televisores, quadros e bancadas.</li>
              <li>
                Arrume a cama com o enxoval limpo (protetor de colchão, lençóis, fronhas e manta/edredom) e organize as toalhas de banho e rosto dobradas.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => onJumpToChecklist({ type: 'room', roomId: 'room-quartos' })}
              className="mt-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>Abrir checklist de Quartos</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          <div className="bg-slate-50/90 rounded-xl p-4 border border-slate-200/70 space-y-2.5">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Tv className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Sala de Estar e Jantar</span>
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed list-disc pl-4">
              <li>Aspire ou escove o sofá e almofadas.</li>
              <li>Higienize mesas, rack, controles remotos e superfícies com álcool 70%.</li>
            </ul>
            <button
              type="button"
              onClick={() => onJumpToChecklist({ type: 'room', roomId: 'room-sala' })}
              className="mt-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>Abrir checklist da Sala</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* Step 4 */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0 tabular-nums">
            04
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              04. Áreas Externas e Lavanderia
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Conclua os espaços complementares antes da finalização geral dos pisos internos:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-50/90 rounded-xl p-4 border border-slate-200/70 space-y-2.5">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Sun className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Varanda e Área Externa</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Limpe vidros/guarda-corpo, móveis externos, churrasqueira (se aplicável) e lave/varra o piso.
            </p>
            <button
              type="button"
              onClick={() => onJumpToChecklist({ type: 'room', roomId: 'room-varanda' })}
              className="mt-1 min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>Abrir checklist da Varanda</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          <div className="bg-slate-50/90 rounded-xl p-4 border border-slate-200/70 space-y-2.5">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Droplets className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Área de Serviço / Lavanderia</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Limpe o tanque, a parte externa da máquina de lavar e organize os produtos e utensílios de limpeza.
            </p>
            <button
              type="button"
              onClick={() => onJumpToChecklist({ type: 'room', roomId: 'room-lavanderia' })}
              className="mt-1 min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>Abrir checklist da Lavanderia</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* Step 5 */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0 tabular-nums">
            05
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              05. Finalização de Pisos e Conferência Final
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Últimos ajustes para entregar o imóvel pronto para o próximo check-in:
            </p>
          </div>
        </div>

        <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
            <p>
              <strong className="text-slate-900">Pisos (De dentro para fora):</strong> Varra e passe pano com desinfetante suave começando pelos cômodos mais ao fundo (quartos e sala) e terminando na porta de entrada, para não pisar no chão já limpo.
            </p>
          </div>

          <div className="bg-emerald-50/70 rounded-xl p-4 border border-emerald-200/70 space-y-2">
            <h3 className="font-bold text-emerald-950 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Toque Final</span>
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-emerald-950/90 leading-relaxed list-disc pl-4">
              <li>Coloque os itens de boas-vindas (águas, sachês de café/chá).</li>
              <li>
                Confira se todos os <strong className="tabular-nums">{totalChecklistItems} itens</strong> do checklist estão marcados, anexe as fotos de cada ambiente e colha a assinatura digital antes de emitir o relatório.
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onJumpToChecklist({ type: 'section', sectionId: 'inventory' })}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Package className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Conferir Boas-Vindas</span>
          </button>
          <button
            type="button"
            onClick={() => onJumpToChecklist({ type: 'section', sectionId: 'finalize' })}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FileCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Assinatura e Emitir Relatório</span>
          </button>
        </div>
      </section>
    </div>
  );
};
