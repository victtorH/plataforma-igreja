import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Heart } from 'lucide-react';
import { AMOR_EM_ACAO_ITEMS, type AmorEmAcaoItem } from '../../data/churchData';
import { APPLE_SPRING, APPLE_SPRING_SNAPPY, resolveKeyboardIndex } from '../../lib/appleMotion';
import { ResilientImage } from '../ui/ResilientImage';
import type { SitePage } from '../../App';

interface AmorEmAcaoTabProps {
  joinedActions: string[];
  onToggleJoinAction: (actionId: string) => void;
  likedActions: string[];
  onToggleLikeAction: (actionId: string) => void;
  onNavigate: (page: SitePage) => void;
}

type DetailSubTab = 'historia' | 'impacto' | 'ajudar';

export function AmorEmAcaoTab({
  joinedActions,
  onToggleJoinAction,
  likedActions,
  onToggleLikeAction,
  onNavigate,
}: AmorEmAcaoTabProps) {
  const [selectedItem, setSelectedItem] = useState<AmorEmAcaoItem | null>(null);
  const [subTab, setSubTab] = useState<DetailSubTab>('historia');
  const subTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const detailTabs: Array<{ id: DetailSubTab; label: string }> = [
    { id: 'historia', label: 'História' },
    { id: 'impacto', label: 'Impacto' },
    { id: 'ajudar', label: 'Como Ajudar' },
  ];

  const handleOpenDetail = (item: AmorEmAcaoItem) => {
    setSelectedItem(item);
    setSubTab('historia');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubTabKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const currentIdx = detailTabs.findIndex((t) => t.id === subTab);
    const nextIdx = resolveKeyboardIndex(event.key, currentIdx, detailTabs.length);
    if (nextIdx === null || nextIdx === currentIdx) return;
    event.preventDefault();
    setSubTab(detailTabs[nextIdx].id);
    subTabRefs.current[nextIdx]?.focus();
  };

  if (selectedItem) {
    const isJoined = joinedActions.includes(selectedItem.id);

    return (
      <div className="min-h-dvh bg-[#F8F5EE] text-[#132E47] pt-5 sm:pt-8 lg:pt-12 pb-12 lg:pb-20">
        <motion.div
          key={selectedItem.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={APPLE_SPRING}
          className="max-w-5xl lg:max-w-[1240px] xl:max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14"
        >
          <button
            type="button"
            onClick={() => setSelectedItem(null)}
            className="min-h-[44px] -ml-2 px-2 rounded-xl text-xs font-semibold text-[#465E75] hover:text-[#132E47] inline-flex items-center gap-1.5 apple-press whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Voltar para Amor em Ação</span>
          </button>

          {/* Detalhe com foto isolada dialogando com texto aberto (2ª tela de inspo_Amor_em_A__o.jpg) */}
          <div className="mt-5 lg:mt-8 grid grid-cols-1 lg:grid-cols-[1.04fr_0.96fr] gap-8 lg:gap-16 xl:gap-20 items-start">
            <div className="relative lg:sticky lg:top-10 rounded-[28px] lg:rounded-[30px] overflow-hidden aspect-[4/4.1] bg-[#132E47] apple-photo-frame">
              <ResilientImage
                src={selectedItem.image}
                alt={selectedItem.imageAlt}
                fallbackTitle={selectedItem.title}
                className="w-full h-full object-cover"
              />

              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#132E47]/95 via-[#132E47]/40 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-xs font-medium text-[#F8F5EE]/85 type-meta">
                  {selectedItem.frequency}
                </p>
                <h1 className="mt-1.5 type-display-section text-[28px] sm:text-[36px] font-semibold text-[#F8F5EE]">
                  {selectedItem.title}
                </h1>
              </div>
            </div>

            <div className="flex flex-col pt-1">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2" aria-hidden="true">
                  {selectedItem.volunteerInitials.map((initials, idx) => (
                    <span
                      key={initials}
                      className={`w-9 h-9 rounded-full border-2 border-[#F8F5EE] flex items-center justify-center text-xs font-semibold ${
                        idx % 2 === 0
                          ? 'bg-[#132E47] text-[#F8F5EE]'
                          : 'bg-[#3B86B8] text-[#FFFDF9]'
                      }`}
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <p className="text-sm font-medium text-[#465E75]">{selectedItem.reachLabel}</p>
              </div>

              {/* Sub-abas com sublinhado deslizante Apple (layoutId) */}
              <div
                role="tablist"
                aria-label="Detalhes da ação social"
                onKeyDown={handleSubTabKeyDown}
                className="mt-7 flex items-center gap-6 lg:gap-8 border-b border-[#132E47]/10"
              >
                {detailTabs.map((tab, idx) => {
                  const active = subTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        subTabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSubTab(tab.id)}
                      className={`min-h-[44px] text-sm font-semibold relative transition-colors whitespace-nowrap apple-press ${
                        active ? 'text-[#132E47]' : 'text-[#465E75] hover:text-[#132E47]'
                      }`}
                    >
                      {tab.label}
                      {active && (
                        <motion.span
                          layoutId="amor-detail-tab"
                          transition={APPLE_SPRING_SNAPPY}
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#3B86B8]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 min-h-[152px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={subTab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={APPLE_SPRING_SNAPPY}
                  >
                    {subTab === 'historia' && (
                      <p className="text-[15px] sm:text-base leading-[1.7] text-[#465E75]">
                        {selectedItem.story}
                      </p>
                    )}

                    {subTab === 'impacto' && (
                      <ul className="space-y-3 text-[15px] sm:text-base leading-[1.68] text-[#465E75]">
                        {selectedItem.impactPoints.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#3B86B8] shrink-0"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {subTab === 'ajudar' && (
                      <ul className="space-y-3 text-[15px] sm:text-base leading-[1.68] text-[#465E75]">
                        {selectedItem.howToHelp.map((step) => (
                          <li key={step} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#132E47] shrink-0"
                            />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => onToggleJoinAction(selectedItem.id)}
                aria-pressed={isJoined}
                className={`mt-7 w-full sm:w-auto sm:self-start min-h-[50px] rounded-full px-7 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 apple-press whitespace-nowrap ${
                  isJoined ? 'bg-[#132E47] text-[#F8F5EE]' : 'apple-cta-sanctuary'
                }`}
              >
                {isJoined ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Interesse registrado</span>
                  </>
                ) : (
                  <span>Quero participar desta ação</span>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#F8F5EE] text-[#132E47] pt-5 sm:pt-8 lg:pt-12 pb-12 lg:pb-20">
      <div className="max-w-6xl lg:max-w-[1240px] xl:max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14">
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="min-h-[44px] -ml-2 px-2 rounded-xl text-xs font-semibold text-[#465E75] hover:text-[#132E47] inline-flex items-center gap-1.5 apple-press whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Voltar ao início</span>
        </button>

        <header className="mt-3 lg:mt-6 max-w-2xl lg:max-w-3xl space-y-2 lg:space-y-3">
          <p className="text-xs font-medium text-[#3B86B8] type-meta">Mural de benfeitorias</p>
          <h1 className="type-display-section text-[34px] sm:text-[44px] lg:text-[50px] font-semibold text-[#132E47]">
            Amor em Ação
          </h1>
          <p className="text-[15px] sm:text-base lg:text-[17px] leading-[1.65] text-[#465E75] max-w-[58ch]">
            Não apenas falamos da Palavra — seguimos os caminhos de Jesus cuidando das famílias e vizinhos ao nosso redor.
          </p>
        </header>

        {/* Galeria aberta em Areia com fotos isoladas conversando com descrições limpas */}
        <div className="mt-8 lg:mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 lg:gap-x-9 gap-y-10 lg:gap-y-14">
          {AMOR_EM_ACAO_ITEMS.map((item) => {
            const isLiked = likedActions.includes(item.id);
            const isJoined = joinedActions.includes(item.id);

            return (
              <article key={item.id} className="group flex flex-col">
                <div className="relative rounded-[26px] aspect-[4/3] overflow-hidden bg-[#EFECE4] apple-photo-frame">
                  <button
                    type="button"
                    onClick={() => handleOpenDetail(item)}
                    aria-label={`Abrir detalhes de ${item.title}`}
                    className="block w-full h-full"
                  >
                    <ResilientImage
                      src={item.image}
                      alt={item.imageAlt}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleLikeAction(item.id)}
                    aria-pressed={isLiked}
                    aria-label={
                      isLiked ? `Remover apoio de ${item.title}` : `Apoiar ${item.title}`
                    }
                    className="absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] rounded-full bg-[#FFFDF9]/88 backdrop-blur-md flex items-center justify-center apple-press shadow-xs"
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isLiked ? 'fill-[#3B86B8] text-[#3B86B8]' : 'text-[#132E47]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="pt-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#465E75] type-meta">
                      {item.shortTag} · {item.reachLabel}
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.015em] text-[#132E47] leading-snug">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm sm:text-[15px] leading-[1.65] text-[#465E75]">
                      {item.cardSummary}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#132E47]/8 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#3B86B8]">
                      {isJoined ? 'Você confirmou apoio' : 'Portas abertas'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(item)}
                      className="min-h-[44px] -mr-2 px-2 rounded-xl text-xs font-semibold text-[#132E47] hover:text-[#3B86B8] inline-flex items-center gap-1.5 apple-press whitespace-nowrap"
                    >
                      <span>Ver história</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
