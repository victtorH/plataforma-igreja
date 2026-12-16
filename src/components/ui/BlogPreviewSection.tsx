import { useCallback, useRef, useState, type KeyboardEvent } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from 'motion/react';
import { ArrowRight, ArrowUpRight, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  BLOG_PREVIEW_POSTS,
  type BlogCardTone,
  type BlogPreviewPost,
} from '../../data/churchData';
import {
  APPLE_MOMENTUM_SPRING,
  APPLE_SPRING,
  getDeckCardVisualState,
  getDeckSlot,
  resolveDeckDragTilt,
  resolveKeyboardIndex,
  resolveSwipeSlide,
} from '../../lib/appleMotion';
import { isTapGesture } from '../../lib/blogEngine';

interface BlogPreviewSectionProps {
  onOpenBlog?: () => void;
  onOpenPost?: (postId: string) => void;
}

const CARD_TONE_STYLES: Record<
  BlogCardTone,
  {
    shell: string;
    glow: string;
    meta: string;
    order: string;
    title: string;
    excerpt: string;
    divider: string;
    scripture: string;
    footnote: string;
  }
> = {
  ivory: {
    shell:
      'bg-[#FFFDF9] text-[#132E47] border border-[#132E47]/10 shadow-[0_24px_48px_-28px_rgba(19,46,71,0.28),0_2px_10px_-2px_rgba(19,46,71,0.06)]',
    glow: 'bg-[radial-gradient(circle_at_88%_14%,rgba(59,134,184,0.12),transparent_56%)]',
    meta: 'text-[#465E75]',
    order: 'text-[#3B86B8]',
    title: 'text-[#132E47]',
    excerpt: 'text-[#465E75]',
    divider: 'border-[#132E47]/10',
    scripture: 'text-[#132E47]',
    footnote: 'text-[#465E75]',
  },
  'deep-blue': {
    shell:
      'bg-[#132E47] text-[#F8F5EE] border border-[#F8F5EE]/14 shadow-[0_28px_52px_-24px_rgba(19,46,71,0.52),inset_0_1px_0_rgba(255,255,255,0.16)]',
    glow: 'bg-[radial-gradient(circle_at_85%_15%,rgba(154,208,240,0.2),transparent_58%)]',
    meta: 'text-[#F8F5EE]/72',
    order: 'text-[#9AD0F0]',
    title: 'text-[#F8F5EE]',
    excerpt: 'text-[#F8F5EE]/82',
    divider: 'border-[#F8F5EE]/14',
    scripture: 'text-[#F8F5EE]',
    footnote: 'text-[#9AD0F0]/90',
  },
  'warm-sand': {
    shell:
      'bg-[#E6EFF5] text-[#132E47] border border-[#3B86B8]/22 shadow-[0_24px_46px_-26px_rgba(19,46,71,0.28),inset_0_1px_0_rgba(255,255,255,0.72)]',
    glow: 'bg-[radial-gradient(circle_at_16%_14%,rgba(59,134,184,0.16),transparent_58%)]',
    meta: 'text-[#395570]',
    order: 'text-[#2B6E9C]',
    title: 'text-[#132E47]',
    excerpt: 'text-[#395570]',
    divider: 'border-[#132E47]/12',
    scripture: 'text-[#132E47]',
    footnote: 'text-[#395570]',
  },
};

interface EditorialDeckCardProps {
  post: BlogPreviewPost;
  depth: number;
  reducedMotion: boolean;
  onSwipeCommit: (offsetX: number, velocityX: number) => void;
  onPromote: () => void;
  onOpenPost?: (postId: string) => void;
}

function EditorialDeckCard({
  post,
  depth,
  reducedMotion,
  onSwipeCommit,
  onPromote,
  onOpenPost,
}: EditorialDeckCardProps) {
  const isFront = depth === 0;
  const visual = getDeckCardVisualState(depth);
  const styles = CARD_TONE_STYLES[post.tone];

  const didDragRef = useRef(false);
  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, (latest) =>
    reducedMotion ? 0 : resolveDeckDragTilt(latest)
  );

  const handleDragStart = () => {
    didDragRef.current = false;
  };

  const handleDrag = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!isTapGesture(info.offset.x, info.offset.y)) {
      didDragRef.current = true;
    }
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const moved = !isTapGesture(info.offset.x, info.offset.y);
    if (moved) {
      didDragRef.current = true;
      onSwipeCommit(info.offset.x, info.velocity.x);
    }
    // Anima sempre a partir da posição atual (interruptível, sem salto brusco)
    animate(dragX, 0, {
      ...APPLE_MOMENTUM_SPRING,
      velocity: info.velocity.x * 0.25,
    });
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 80);
  };

  const handleFrontClick = () => {
    if (didDragRef.current) return;
    onOpenPost?.(post.id);
  };

  const cardInnerContent = (
    <>
      {/* Topo editorial visível mesmo quando o cartão espia na camada de trás */}
      <div className="w-full flex items-center justify-between gap-3 text-[11px] sm:text-xs font-medium type-meta">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`font-semibold ${styles.order}`}>{post.orderLabel}</span>
          <span aria-hidden="true" className={styles.meta}>
            ·
          </span>
          <span className={`truncate ${styles.meta}`}>{post.category}</span>
        </div>
        <span className={`shrink-0 ${styles.meta}`}>{post.readTime}</span>
      </div>

      {/* Corpo editorial */}
      <div className="mt-7 sm:mt-8 flex-1 w-full flex flex-col justify-center">
        <h3
          className={`font-display font-semibold text-[25px] sm:text-[29px] lg:text-[32px] leading-[1.16] tracking-[-0.02em] text-balance ${styles.title}`}
        >
          {post.title}
        </h3>

        <p
          className={`mt-4 text-[14.5px] sm:text-[15.5px] lg:text-base leading-[1.64] max-w-[44ch] ${styles.excerpt}`}
        >
          {post.excerpt}
        </p>
      </div>

      {/* Rodapé do cartão com referência bíblica e sinal sutil de continuidade */}
      <div
        className={`mt-5 pt-4 w-full border-t ${styles.divider} flex items-center justify-between gap-3 text-xs type-meta`}
      >
        <span className={`inline-flex items-center gap-1.5 font-semibold ${styles.scripture}`}>
          <BookOpen className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
          <span>{post.scriptureHint}</span>
        </span>
        <span className={`inline-flex items-center gap-1 font-medium ${styles.footnote}`}>
          <span>{isFront ? 'Toque para ler' : 'Toque para abrir'}</span>
          {isFront && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
        </span>
      </div>
    </>
  );

  return (
    <motion.article
      aria-hidden={!isFront}
      drag={isFront && !reducedMotion ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.82}
      dragMomentum={false}
      whileTap={isFront && !reducedMotion ? { scale: 0.985 } : undefined}
      onDragStart={isFront ? handleDragStart : undefined}
      onDrag={isFront ? handleDrag : undefined}
      onDragEnd={isFront ? handleDragEnd : undefined}
      style={{
        x: dragX,
        rotate,
        zIndex: visual.zIndex,
        transformOrigin: '50% 0%',
      }}
      animate={
        reducedMotion
          ? {
              opacity: isFront ? 1 : 0,
              scale: 1,
              y: 0,
            }
          : {
              scale: visual.scale,
              y: visual.y,
              opacity: visual.opacity,
            }
      }
      transition={reducedMotion ? { duration: 0.2, ease: 'easeOut' } : APPLE_SPRING}
      className={`absolute inset-x-0 bottom-0 h-[368px] sm:h-[386px] lg:h-[404px] rounded-[28px] lg:rounded-[32px] overflow-hidden select-none ${
        styles.shell
      } ${
        isFront
          ? 'cursor-pointer active:cursor-grabbing touch-pan-y'
          : 'cursor-pointer'
      }`}
    >
      {/* Luz atmosférica sutil de capa editorial */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${styles.glow}`} />

      {/* Superfície clicável acessível para camadas de trás (sem div clicável) */}
      {!isFront && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Trazer para frente: ${post.title}`}
          onClick={onPromote}
          className="absolute inset-0 z-20 rounded-[28px] lg:rounded-[32px] focus:outline-none"
        />
      )}

      {isFront ? (
        <button
          type="button"
          onClick={handleFrontClick}
          aria-label={`Ler artigo completo: ${post.title}`}
          className="relative z-10 w-full h-full text-left px-6 pt-3.5 pb-6 sm:px-8 sm:pt-4 sm:pb-7 lg:px-9 lg:pt-4 lg:pb-8 flex flex-col rounded-[28px] lg:rounded-[32px] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#3B86B8]"
        >
          {cardInnerContent}
        </button>
      ) : (
        <div className="relative z-10 h-full px-6 pt-3.5 pb-6 sm:px-8 sm:pt-4 sm:pb-7 lg:px-9 lg:pt-4 lg:pb-8 flex flex-col">
          {cardInnerContent}
        </div>
      )}
    </motion.article>
  );
}

export function BlogPreviewSection({ onOpenBlog, onOpenPost }: BlogPreviewSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = Boolean(useReducedMotion());
  const totalPosts = BLOG_PREVIEW_POSTS.length;
  const activePost = BLOG_PREVIEW_POSTS[activeIndex] ?? BLOG_PREVIEW_POSTS[0];

  const goToIndex = useCallback(
    (nextIdx: number) => {
      const normalized = ((nextIdx % totalPosts) + totalPosts) % totalPosts;
      setActiveIndex(normalized);
    },
    [totalPosts]
  );

  const handleSwipeCommit = useCallback(
    (offsetX: number, velocityX: number) => {
      const next = resolveSwipeSlide(activeIndex, totalPosts, offsetX, velocityX, 62);
      if (next !== activeIndex) {
        setActiveIndex(next);
      }
    },
    [activeIndex, totalPosts]
  );

  const handleDeckKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const nextIdx = resolveKeyboardIndex(event.key, activeIndex, totalPosts);
    if (nextIdx !== null) {
      event.preventDefault();
      goToIndex(nextIdx);
    }
  };

  // Intencionalmente sem ação quando onOpenBlog não é fornecido (próxima implementação)
  const handleCtaClick = () => {
    if (onOpenBlog) {
      onOpenBlog();
    }
  };

  return (
    <section
      aria-labelledby="blog-preview-titulo"
      className="py-10 sm:py-14 lg:py-20 xl:py-24 border-b border-[#132E47]/8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[0.84fr_1.16fr] gap-6 sm:gap-8 lg:gap-16 xl:gap-20 lg:items-center">
        {/* Coluna editorial (Mobile: abertura limpa acima da pilha | Desktop: coluna esquerda com controles e CTA) */}
        <div className="space-y-4 lg:space-y-6">
          <p className="text-xs font-medium text-[#3B86B8] type-meta">
            Blog da Casa · Leituras semanais
          </p>
          <h2
            id="blog-preview-titulo"
            className="type-display-section text-[28px] sm:text-[36px] lg:text-[42px] xl:text-[46px] font-semibold text-[#132E47]"
          >
            Palavras que acompanham a sua semana.
          </h2>
          <p className="text-[15px] sm:text-base lg:text-[17px] leading-[1.66] text-[#465E75] max-w-[44ch]">
            Estudos bíblicos, reflexões pastorais e conversas sinceras para fortalecer a fé no cotidiano do lar.
          </p>

          {/* Controles + CTA exclusivos do layout desktop */}
          <div className="hidden lg:flex lg:flex-col lg:gap-6 pt-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToIndex(activeIndex - 1)}
                  aria-label="Leitura anterior do blog"
                  className="w-11 h-11 rounded-full bg-[#FFFDF9] border border-[#132E47]/12 text-[#132E47] hover:border-[#3B86B8]/50 hover:text-[#3B86B8] flex items-center justify-center apple-press apple-desktop-lift"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => goToIndex(activeIndex + 1)}
                  aria-label="Próxima leitura do blog"
                  className="w-11 h-11 rounded-full bg-[#FFFDF9] border border-[#132E47]/12 text-[#132E47] hover:border-[#3B86B8]/50 hover:text-[#3B86B8] flex items-center justify-center apple-press apple-desktop-lift"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs font-medium text-[#465E75] type-meta">
                <span className="font-semibold text-[#132E47]">
                  {activePost.orderLabel} / 0{totalPosts}
                </span>
                <span aria-hidden="true" className="text-[#465E75]/45">
                  ·
                </span>
                <span>{activePost.category}</span>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={handleCtaClick}
                className="min-h-[52px] px-7 py-3.5 rounded-full apple-cta-sanctuary text-sm font-semibold inline-flex items-center justify-center gap-2.5 apple-press apple-desktop-lift whitespace-nowrap group"
              >
                <span>Explorar o blog da igreja</span>
                <ArrowRight
                  className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Pilha Editorial em Camadas estilo Apple Today */}
        <div className="w-full max-w-[540px] mx-auto lg:max-w-none">
          <p className="sr-only" aria-live="polite">
            Leitura {activeIndex + 1} de {totalPosts}: {activePost.title}
          </p>

          <div
            tabIndex={0}
            onKeyDown={handleDeckKeyDown}
            role="region"
            aria-label="Destaques em camadas do blog da igreja. Use as setas esquerda e direita ou arraste o cartão."
            data-testid="blog-editorial-deck"
            className="relative h-[424px] sm:h-[444px] lg:h-[462px] pt-14 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B86B8] rounded-[32px]"
          >
            {BLOG_PREVIEW_POSTS.map((post, index) => {
              const depth = getDeckSlot(index, activeIndex, totalPosts);
              return (
                <EditorialDeckCard
                  key={post.id}
                  post={post}
                  depth={depth}
                  reducedMotion={reducedMotion}
                  onSwipeCommit={handleSwipeCommit}
                  onPromote={() => goToIndex(index)}
                  onOpenPost={onOpenPost}
                />
              );
            })}
          </div>

          {/* Barra tátil mobile (zona do polegar: índice editorial + botões 44x44) */}
          <div className="mt-5 flex items-center justify-between gap-4 lg:hidden">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#132E47] type-meta">
                {activePost.orderLabel} de 0{totalPosts}
              </span>
              <div
                className="flex items-center gap-1.5"
                role="tablist"
                aria-label="Selecionar leitura em destaque"
              >
                {BLOG_PREVIEW_POSTS.map((post, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={post.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Leitura ${idx + 1}: ${post.title}`}
                      onClick={() => goToIndex(idx)}
                      className="min-h-[44px] px-1 flex items-center justify-center apple-press"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'w-7 bg-[#132E47]'
                            : 'w-2 bg-[#132E47]/22'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => goToIndex(activeIndex - 1)}
                aria-label="Leitura anterior"
                className="w-11 h-11 rounded-full bg-[#FFFDF9] border border-[#132E47]/12 text-[#132E47] flex items-center justify-center apple-press"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goToIndex(activeIndex + 1)}
                aria-label="Próxima leitura"
                className="w-11 h-11 rounded-full bg-[#FFFDF9] border border-[#132E47]/12 text-[#132E47] flex items-center justify-center apple-press"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* CTA principal na zona natural do polegar (mobile) — sem ação por enquanto */}
          <div className="mt-5 lg:hidden">
            <button
              type="button"
              onClick={handleCtaClick}
              className="w-full min-h-[52px] px-7 py-3.5 rounded-full apple-cta-sanctuary text-sm font-semibold inline-flex items-center justify-center gap-2.5 apple-press whitespace-nowrap"
            >
              <span>Explorar o blog da igreja</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
