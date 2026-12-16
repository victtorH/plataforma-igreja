import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { ArrowRight, Calendar, Check, Heart } from 'lucide-react';
import { MINISTRIES, type MinistryItem } from '../../data/churchData';
import {
  APPLE_SPRING_SNAPPY,
  resolveKeyboardIndex,
  resolveSwipeSlide,
} from '../../lib/appleMotion';
import { MinistryIcon, MinistrySheet } from './MinistrySheet';

interface MinistriesSectionProps {
  interestedMinistries: string[];
  onToggleMinistryInterest: (ministryId: string) => void;
}

export function MinistriesSection({
  interestedMinistries,
  onToggleMinistryInterest,
}: MinistriesSectionProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [sheetMinistryId, setSheetMinistryId] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const railRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cardDidDragRef = useRef(false);
  const dragStateRef = useRef<{
    isDown: boolean;
    pointerId: number | null;
    startX: number;
    startScrollLeft: number;
    didDrag: boolean;
  }>({
    isDown: false,
    pointerId: null,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });

  const selectedMinistry: MinistryItem = MINISTRIES[selectedIndex] ?? MINISTRIES[0];
  const sheetMinistry = sheetMinistryId
    ? MINISTRIES.find((item) => item.id === sheetMinistryId) ?? null
    : null;

  const updateScrollMasks = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 6);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 6);
  }, []);

  useEffect(() => {
    updateScrollMasks();
    window.addEventListener('resize', updateScrollMasks);
    return () => window.removeEventListener('resize', updateScrollMasks);
  }, [updateScrollMasks]);

  const selectMinistryAt = useCallback(
    (nextIndex: number, direction?: 1 | -1) => {
      const normalized = ((nextIndex % MINISTRIES.length) + MINISTRIES.length) % MINISTRIES.length;
      if (normalized !== selectedIndex) {
        setSlideDirection(direction ?? (normalized > selectedIndex ? 1 : -1));
        setSelectedIndex(normalized);
      }

      const chipEl = chipRefs.current[normalized];
      if (chipEl) {
        chipEl.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    },
    [selectedIndex]
  );

  // Arraste horizontal 1:1 com histerese de 8px (Apple Design §2 & §10) para desktop e mobile
  const handleRailPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return; // Touch usa rolagem inercial nativa fluida do iOS/Android
    const el = railRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      didDrag: false,
    };
  };

  const handleRailPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const el = railRef.current;
    if (!state.isDown || !el) return;

    const deltaX = e.clientX - state.startX;
    if (!state.didDrag && Math.abs(deltaX) > 8) {
      state.didDrag = true;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unavailable
      }
    }

    if (state.didDrag) {
      el.scrollLeft = state.startScrollLeft - deltaX;
      updateScrollMasks();
    }
  };

  const handleRailPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const el = railRef.current;
    if (state.didDrag && el && state.pointerId !== null) {
      try {
        el.releasePointerCapture(state.pointerId);
      } catch {
        // Ignore
      }
    }
    state.isDown = false;
    state.pointerId = null;
    if (state.didDrag) {
      window.setTimeout(() => {
        dragStateRef.current.didDrag = false;
      }, 0);
    }
  };

  // Gesto de deslizar 1:1 no próprio card para navegar entre ministérios no mobile
  const handleCardDragStart = () => {
    cardDidDragRef.current = true;
  };

  const handleCardDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const nextIdx = resolveSwipeSlide(
      selectedIndex,
      MINISTRIES.length,
      info.offset.x,
      info.velocity.x,
      64
    );
    if (nextIdx !== selectedIndex) {
      const dir: 1 | -1 = info.offset.x + info.velocity.x * 0.1 < 0 ? 1 : -1;
      selectMinistryAt(nextIdx, dir);
    }
    window.setTimeout(() => {
      cardDidDragRef.current = false;
    }, 0);
  };

  const handleRailKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const nextIdx = resolveKeyboardIndex(event.key, selectedIndex, MINISTRIES.length);
    if (nextIdx === null) return;
    event.preventDefault();
    const dir: 1 | -1 = event.key === 'ArrowLeft' || event.key === 'Home' ? -1 : 1;
    selectMinistryAt(nextIdx, dir);
    chipRefs.current[nextIdx]?.focus();
  };

  const isInterested = interestedMinistries.includes(selectedMinistry.id);

  return (
    <>
      <section
        aria-labelledby="ministerios-titulo"
        className="py-12 sm:py-16 lg:py-20 xl:py-24 border-b border-[#132E47]/8"
      >
        {/* Cabeçalho limpo estilo referência (sem barra de pesquisa e sem nav bar) */}
        <div className="space-y-1.5 lg:space-y-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2
              id="ministerios-titulo"
              className="type-display-section text-[28px] sm:text-[36px] lg:text-[42px] xl:text-[46px] font-semibold text-[#132E47]"
            >
              Encontre seu lugar na nossa casa
            </h2>
            <span className="text-xs sm:text-sm font-medium text-[#465E75] type-meta">
              {MINISTRIES.length} ministérios
            </span>
          </div>
          <p className="text-sm sm:text-[15px] lg:text-base text-[#465E75]">
            <span className="lg:hidden">
              Deslize para o lado e toque em um ministério para ler o convite.
            </span>
            <span className="hidden lg:inline">
              Escolha um ministério abaixo para ler o convite e conhecer a equipe.
            </span>
          </p>
        </div>

        {/* Trilho horizontal com rolagem lateral fluida, máscaras de borda Apple (§12) e centralização automática */}
        <div className="relative mt-6 -mx-5 sm:mx-0">
          {canScrollLeft && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 sm:w-10 bg-gradient-to-r from-[#F8F5EE] via-[#F8F5EE]/75 to-transparent"
            />
          )}
          {canScrollRight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-20 w-10 sm:w-12 bg-gradient-to-l from-[#F8F5EE] via-[#F8F5EE]/80 to-transparent"
            />
          )}

          <div
            ref={railRef}
            role="tablist"
            aria-label="Escolher ministério para ver convite"
            onScroll={updateScrollMasks}
            onKeyDown={handleRailKeyDown}
            onPointerDown={handleRailPointerDown}
            onPointerMove={handleRailPointerMove}
            onPointerUp={handleRailPointerUp}
            onPointerCancel={handleRailPointerUp}
            className="flex items-center gap-2.5 lg:gap-3 overflow-x-auto overscroll-x-contain no-scrollbar px-5 sm:px-0 py-2 scroll-px-5 touch-pan-x cursor-grab active:cursor-grabbing select-none"
          >
            {MINISTRIES.map((ministry, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={ministry.id}
                  ref={(el) => {
                    chipRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    if (dragStateRef.current.didDrag) return;
                    selectMinistryAt(idx);
                  }}
                  className={`relative min-h-[44px] px-4.5 py-2.5 rounded-full text-[13px] sm:text-sm font-semibold whitespace-nowrap shrink-0 apple-press transition-colors ${
                    isSelected
                      ? 'text-[#FFFDF9]'
                      : 'bg-[#EFECE4] text-[#465E75] hover:bg-[#E5E0D5] hover:text-[#132E47]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="active-ministry-chip"
                      transition={APPLE_SPRING_SNAPPY}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#3B86B8] shadow-[0_8px_18px_-8px_rgba(59,134,184,0.6)]"
                    />
                  )}
                  <span className="relative z-10">{ministry.chipLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile: card único com swipe 1:1 | Desktop (lg+): card à esquerda + painel de acolhimento e ação à direita */}
        <div className="mt-5 lg:mt-7 max-w-3xl lg:max-w-none lg:grid lg:grid-cols-[0.94fr_1.06fr] lg:gap-8 xl:gap-10 lg:items-start">
          <div className="overflow-x-clip">
            <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
              <motion.div
                key={selectedMinistry.id}
                custom={slideDirection}
                initial={{ opacity: 0, x: slideDirection * 22 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: slideDirection * -18 }}
                transition={APPLE_SPRING_SNAPPY}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragStart={handleCardDragStart}
                onDragEnd={handleCardDragEnd}
                className="touch-pan-y"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (cardDidDragRef.current) return;
                    setSheetMinistryId(selectedMinistry.id);
                  }}
                  aria-label={`Abrir detalhes de ${selectedMinistry.name}`}
                  className="w-full text-left rounded-[24px] lg:rounded-[28px] bg-[#FFFDF9] border border-[#132E47]/6 shadow-[0_14px_34px_-24px_rgba(19,46,71,0.22)] hover:border-[#3B86B8]/35 hover:shadow-[0_18px_38px_-22px_rgba(19,46,71,0.28)] p-5 sm:p-7 lg:p-8 transition-all duration-200 apple-press apple-desktop-lift group"
                >
                  {/* Linha 1: Ícone + Nome + Horário em alinhamento limpo sem espremer a descrição */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-[#F8F5EE] border border-[#132E47]/6 text-[#132E47] group-hover:text-[#3B86B8] flex items-center justify-center shrink-0 transition-colors">
                        <MinistryIcon iconKey={selectedMinistry.iconKey} className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base sm:text-lg lg:text-xl font-semibold text-[#132E47] leading-snug truncate">
                          {selectedMinistry.name}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-[#465E75] sm:hidden tabular-nums">
                          {selectedMinistry.scheduleBadge}
                        </p>
                      </div>
                    </div>

                    <span className="hidden sm:inline-block text-sm font-semibold text-[#132E47] tabular-nums whitespace-nowrap shrink-0">
                      {selectedMinistry.scheduleBadge}
                    </span>
                  </div>

                  {/* Descrição convidativa com largura livre para leitura confortável */}
                  <p className="mt-4 lg:mt-5 text-[15px] lg:text-base leading-[1.64] lg:leading-[1.68] text-[#465E75] max-w-[56ch]">
                    {selectedMinistry.shortInvite}
                  </p>

                  {/* Divisor tracejado sutil característico da referência */}
                  <div
                    aria-hidden="true"
                    className="my-4 sm:my-5 lg:my-6 border-t border-dashed border-[#132E47]/12"
                  />

                  {/* Rodapé de linha única com coordenação, estado e ação clara */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0 text-xs sm:text-[13px]">
                      <span className="text-[#465E75] font-medium truncate">
                        {selectedMinistry.leader}
                      </span>
                      <span aria-hidden="true" className="text-[#465E75]/35 shrink-0">
                        ·
                      </span>
                      <span
                        className={`font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                          isInterested ? 'text-[#3B86B8]' : 'text-[#132E47]'
                        }`}
                      >
                        {isInterested && (
                          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{isInterested ? 'Interesse salvo' : 'Portas abertas'}</span>
                      </span>
                    </div>

                    <span className="text-xs sm:text-[13px] font-semibold text-[#3B86B8] inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>Ver detalhes</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </button>
              </motion.div>
            </AnimatePresence>

            {/* Indicação discreta de atalho e posição — exclusiva para computador */}
            <div className="hidden lg:flex items-center justify-between gap-4 px-2 pt-4 text-xs text-[#465E75]/80 type-meta">
              <span>
                Ministério {selectedIndex + 1} de {MINISTRIES.length}
              </span>
              <span>Use ← e → nas abas acima para alternar</span>
            </div>
          </div>

          {/* Painel de acolhimento e ação ao vivo — exclusivo para computador (mobile permanece intacto) */}
          <aside
            aria-label={`Acolhimento e ação do ministério ${selectedMinistry.name}`}
            className="hidden lg:flex lg:flex-col rounded-[28px] bg-[#FFFDF9] border border-[#132E47]/7 shadow-[0_18px_42px_-28px_rgba(19,46,71,0.2)] p-8 xl:p-9"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedMinistry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={APPLE_SPRING_SNAPPY}
                className="flex flex-col justify-between h-full gap-6"
              >
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-[#3B86B8] type-meta">
                      Acolhimento e participação
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#465E75] type-meta">
                      <Calendar className="w-3.5 h-3.5 text-[#3B86B8] shrink-0" aria-hidden="true" />
                      <span>{selectedMinistry.meetingCadence}</span>
                    </span>
                  </div>

                  <p className="text-base leading-[1.72] text-[#132E47]/90 max-w-[56ch]">
                    {selectedMinistry.fullDescription}
                  </p>

                  <div className="rounded-[20px] bg-[#F8F5EE] border border-[#132E47]/6 p-5 flex items-start gap-3">
                    <Heart
                      className="w-4 h-4 text-[#3B86B8] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <p className="text-sm leading-[1.65] text-[#465E75]">
                      {selectedMinistry.welcomeNote}
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#132E47]/8 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#465E75] type-meta">
                      Coordenação
                    </p>
                    <p className="text-sm font-semibold text-[#132E47] truncate mt-0.5">
                      {selectedMinistry.leader}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleMinistryInterest(selectedMinistry.id)}
                    aria-pressed={isInterested}
                    className={`min-h-[48px] px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 apple-press apple-desktop-lift whitespace-nowrap ${
                      isInterested ? 'bg-[#132E47] text-[#F8F5EE]' : 'apple-cta-sanctuary'
                    }`}
                  >
                    {isInterested ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Interesse salvo</span>
                      </>
                    ) : (
                      <span>Quero conhecer esta equipe</span>
                    )}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </aside>
        </div>
      </section>

      {/* Painel deslizante estilo Apple com detalhes e confirmação de interesse */}
      <MinistrySheet
        ministry={sheetMinistry}
        isInterested={sheetMinistry ? interestedMinistries.includes(sheetMinistry.id) : false}
        onToggleInterest={onToggleMinistryInterest}
        onClose={() => setSheetMinistryId(null)}
      />
    </>
  );
}
