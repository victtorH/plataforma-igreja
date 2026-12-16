import { useEffect } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import {
  Check,
  Clock,
  Coffee,
  Heart,
  HeartHandshake,
  Music,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { MinistryIconKey, MinistryItem } from '../../data/churchData';
import { APPLE_SHEET_SPRING, shouldDismissSheet } from '../../lib/appleMotion';

export function MinistryIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: MinistryIconKey;
  className?: string;
}) {
  switch (iconKey) {
    case 'music':
      return <Music className={className} aria-hidden="true" />;
    case 'kids':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'youth':
      return <Users className={className} aria-hidden="true" />;
    case 'family':
      return <Heart className={className} aria-hidden="true" />;
    case 'social':
      return <HeartHandshake className={className} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className={className} aria-hidden="true" />;
  }
}

interface MinistrySheetProps {
  ministry: MinistryItem | null;
  isInterested: boolean;
  onToggleInterest: (ministryId: string) => void;
  onClose: () => void;
}

export function MinistrySheet({
  ministry,
  isInterested,
  onToggleInterest,
  onClose,
}: MinistrySheetProps) {
  useEffect(() => {
    if (!ministry) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [ministry, onClose]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (shouldDismissSheet(info.offset.y, info.velocity.y)) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {ministry && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ministry-sheet-title"
        >
          {/* Dim-to-focus scrim (Apple Design §12) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            aria-hidden="true"
            className="absolute inset-0 bg-[#132E47]/42 backdrop-blur-[4px]"
          />

          {/* Painel deslizante simétrico (entra pela base, sai pela base com arraste 1:1) */}
          <motion.div
            key={ministry.id}
            initial={{ opacity: 0, y: 84 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 84 }}
            transition={APPLE_SHEET_SPRING}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.06, bottom: 0.55 }}
            onDragEnd={handleDragEnd}
            className="relative z-10 w-full sm:max-w-lg rounded-t-[28px] sm:rounded-[28px] bg-[#FFFDF9] text-[#132E47] shadow-[0_24px_64px_-20px_rgba(19,46,71,0.45)] border border-[#132E47]/8 overflow-hidden touch-pan-x"
          >
            {/* Alça de arraste superior (mobile ergonomics) */}
            <div className="pt-3 pb-1 flex justify-center sm:hidden" aria-hidden="true">
              <span className="w-10 h-1.5 rounded-full bg-[#132E47]/16" />
            </div>

            <div className="px-6 pt-4 sm:pt-6 pb-7 sm:pb-8 max-h-[82dvh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-12 h-12 rounded-2xl bg-[#F8F5EE] border border-[#132E47]/6 text-[#3B86B8] flex items-center justify-center shrink-0">
                    <MinistryIcon iconKey={ministry.iconKey} className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#3B86B8] type-meta">Ministério</p>
                    <h3
                      id="ministry-sheet-title"
                      className="font-display text-2xl font-semibold tracking-[-0.015em] text-[#132E47] leading-snug"
                    >
                      {ministry.name}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar detalhes do ministério"
                  className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 rounded-full bg-[#F8F5EE] text-[#465E75] hover:bg-[#EFECE4] hover:text-[#132E47] flex items-center justify-center apple-press shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 pt-4 border-t border-dashed border-[#132E47]/12 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] text-[#465E75] type-meta">
                <span className="inline-flex items-center gap-1.5 text-[#132E47] font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#3B86B8] shrink-0" aria-hidden="true" />
                  <span>{ministry.meetingCadence}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#465E75] shrink-0" aria-hidden="true" />
                  <span>Coordenação: {ministry.leader}</span>
                </span>
              </div>

              <p className="mt-5 text-[15px] sm:text-base leading-[1.68] text-[#465E75]">
                {ministry.fullDescription}
              </p>

              <div className="mt-5 rounded-2xl bg-[#F8F5EE] px-4 py-3.5 text-xs sm:text-[13px] leading-relaxed text-[#132E47]">
                {ministry.welcomeNote}
              </div>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleInterest(ministry.id)}
                  aria-pressed={isInterested}
                  className={`w-full sm:flex-1 min-h-[50px] px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 apple-press whitespace-nowrap ${
                    isInterested
                      ? 'bg-[#132E47] text-[#F8F5EE]'
                      : 'apple-cta-sanctuary'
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

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-full bg-[#EFECE4] text-[#132E47] hover:bg-[#E5E0D5] text-sm font-semibold apple-press whitespace-nowrap"
                >
                  Fechar
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
