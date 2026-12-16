import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
} from 'lucide-react';
import {
  AMOR_EM_ACAO_ITEMS,
  CHURCH_LOCATION,
  ESSENCE_PILLARS,
  FAQ_ITEMS,
  UPCOMING_BANNERS,
} from '../../data/churchData';
import {
  APPLE_MOMENTUM_SPRING,
  APPLE_SPRING,
  APPLE_SPRING_SNAPPY,
  resolveKeyboardIndex,
  resolveSwipeSlide,
} from '../../lib/appleMotion';
import {
  formatVerseForShare,
  getDailyVerse,
  getLocalDateKey,
  msUntilNextMidnight,
} from '../../lib/dailyVerse';
import { BlogPreviewSection } from '../ui/BlogPreviewSection';
import { MinistriesSection } from '../ui/MinistriesSection';
import { ResilientImage } from '../ui/ResilientImage';
import type { SitePage } from '../../App';

const CAROUSEL_AUTOPLAY_MS = 6500;

interface HomePageProps {
  interestedMinistries: string[];
  onToggleMinistryInterest: (ministryId: string) => void;
  onNavigate: (page: SitePage) => void;
  onOpenBlogPost: (postId: string) => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function HomePage({
  interestedMinistries,
  onToggleMinistryInterest,
  onNavigate,
  onOpenBlogPost,
}: HomePageProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(prefersReducedMotion);
  const [isDraggingCarousel, setIsDraggingCarousel] = useState(false);
  const [todayDate, setTodayDate] = useState<Date>(() => new Date());
  const [copiedVerse, setCopiedVerse] = useState(false);
  const [openEssenceId, setOpenEssenceId] = useState<string | null>(ESSENCE_PILLARS[0].id);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const elapsedMsRef = useRef(0);

  const banner = UPCOMING_BANNERS[activeSlide] ?? UPCOMING_BANNERS[0];
  const daily = getDailyVerse(todayDate);
  const featuredAmor = AMOR_EM_ACAO_ITEMS[0];

  const resetProgress = useCallback(() => {
    elapsedMsRef.current = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number, direction?: 1 | -1) => {
      const normalized = ((nextIndex % UPCOMING_BANNERS.length) + UPCOMING_BANNERS.length) % UPCOMING_BANNERS.length;
      if (normalized === activeSlide) return;
      const inferredDirection: 1 | -1 =
        direction ?? (normalized > activeSlide ? 1 : -1);
      setSlideDirection(inferredDirection);
      setActiveSlide(normalized);
      resetProgress();
    },
    [activeSlide, resetProgress]
  );

  // Carrossel com relógio sincronizado ao display (requestAnimationFrame) — pausa e retoma no ponto exato
  useEffect(() => {
    if (isCarouselPaused || isDraggingCarousel || UPCOMING_BANNERS.length <= 1) {
      if (isCarouselPaused && elapsedMsRef.current === 0 && progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(1)';
      }
      return;
    }

    let rafId = 0;
    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(now - lastTimestamp, 100);
      lastTimestamp = now;
      elapsedMsRef.current += delta;

      const ratio = Math.min(1, elapsedMsRef.current / CAROUSEL_AUTOPLAY_MS);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      if (elapsedMsRef.current >= CAROUSEL_AUTOPLAY_MS) {
        elapsedMsRef.current = 0;
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = 'scaleX(0)';
        }
        setSlideDirection(1);
        setActiveSlide((prev) => (prev + 1) % UPCOMING_BANNERS.length);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isCarouselPaused, isDraggingCarousel, activeSlide]);

  // Atualização automática diária da Palavra do Dia na virada da meia-noite e ao retornar à aba
  useEffect(() => {
    let timeoutId = 0;

    const scheduleMidnightRefresh = () => {
      const now = new Date();
      timeoutId = window.setTimeout(() => {
        setTodayDate(new Date());
        scheduleMidnightRefresh();
      }, msUntilNextMidnight(now));
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const now = new Date();
        setTodayDate((prev) =>
          getLocalDateKey(prev) === getLocalDateKey(now) ? prev : now
        );
      }
    };

    scheduleMidnightRefresh();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Atalhos de teclado exclusivos de computador para o carrossel Hero (ArrowLeft / ArrowRight / Space)
  useEffect(() => {
    const handleHeroKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;

      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      const heroEl = heroSectionRef.current;
      const isFocusInsideHero = Boolean(heroEl && target && heroEl.contains(target));
      const isOutsideTablist = !target?.closest('[role="tablist"]') || isFocusInsideHero;
      const isHeroInView = window.scrollY < 420;

      if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && (isFocusInsideHero || (isHeroInView && isOutsideTablist))) {
        const nextIdx = resolveKeyboardIndex(event.key, activeSlide, UPCOMING_BANNERS.length);
        if (nextIdx !== null && nextIdx !== activeSlide) {
          event.preventDefault();
          goToSlide(nextIdx, event.key === 'ArrowRight' ? 1 : -1);
        }
        return;
      }

      if (event.key === ' ' && isFocusInsideHero && tag !== 'BUTTON' && tag !== 'A') {
        event.preventDefault();
        setIsCarouselPaused((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleHeroKeyDown);
    return () => window.removeEventListener('keydown', handleHeroKeyDown);
  }, [activeSlide, goToSlide]);

  const handleBannerDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDraggingCarousel(false);
    const nextIndex = resolveSwipeSlide(
      activeSlide,
      UPCOMING_BANNERS.length,
      info.offset.x,
      info.velocity.x
    );
    if (nextIndex !== activeSlide) {
      const direction: 1 | -1 = info.offset.x + info.velocity.x * 0.1 < 0 ? 1 : -1;
      goToSlide(nextIndex, direction);
    }
  };

  const handleCopyVerse = async () => {
    const shareText = formatVerseForShare(daily.verse);
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Fallback silencioso
    }
    setCopiedVerse(true);
    window.setTimeout(() => setCopiedVerse(false), 2000);
  };

  return (
    <div className="min-h-dvh bg-[#F8F5EE] text-[#132E47]">
      <h1 className="sr-only">Santuário da Fé</h1>

      {/* 1. Carrossel de Banners Responsivos estilo Apple — sem texto sobreposto, arte limpa (mobile e desktop) */}
      <section
        ref={heroSectionRef}
        aria-label="Carrossel de próximos cultos e eventos"
        aria-roledescription="carrossel"
        className="relative w-full"
      >
        {/* Palco arrastável 1:1 com troca responsiva (celular vs telas maiores) */}
        <div className="relative w-full aspect-[2/3] max-h-[82dvh] md:aspect-[16/9] md:max-h-[86vh] overflow-hidden bg-[#132E47]">
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragStart={() => setIsDraggingCarousel(true)}
            onDragEnd={handleBannerDragEnd}
            transition={APPLE_MOMENTUM_SPRING}
            className="relative w-full h-full cursor-grab active:cursor-grabbing touch-pan-y select-none"
          >
            <AnimatePresence initial={false} custom={slideDirection}>
              <motion.div
                key={banner.id}
                custom={slideDirection}
                initial={{ opacity: 0, x: slideDirection * 36, scale: 1.02 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: slideDirection * -24, scale: 1.01 }}
                transition={APPLE_SPRING}
                className="absolute inset-0"
              >
                {banner.mobileContainWithAmbient && (
                  <img
                    src={banner.mobileImage}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="md:hidden absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-80"
                  />
                )}
                <picture className="relative z-10 block w-full h-full">
                  <source media="(min-width: 768px)" srcSet={banner.desktopImage} />
                  <img
                    src={banner.mobileImage}
                    alt={banner.imageAlt}
                    draggable={false}
                    className={`w-full h-full ${
                      banner.mobileContainWithAmbient
                        ? 'object-contain md:object-cover'
                        : 'object-cover'
                    } ${banner.positionClass ?? 'object-center'}`}
                  />
                </picture>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Controle estilo Apple: abaixo do banner no mobile (zero sobreposição ao texto da arte) e flutuante no canto inferior direito no desktop */}
        <div className="pt-3.5 pb-1 px-5 flex justify-center lg:p-0 lg:block lg:absolute lg:bottom-7 lg:right-12 xl:right-14 lg:z-20">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => goToSlide(activeSlide - 1, -1)}
              aria-label="Slide anterior"
              className="hidden lg:flex apple-carousel-glass apple-desktop-glass-btn w-11 h-11 rounded-full text-[#F8F5EE] items-center justify-center apple-press shrink-0"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <div
              className="apple-carousel-glass h-11 px-3.5 rounded-full flex items-center gap-1.5"
              role="tablist"
              aria-label="Selecionar imagem do carrossel"
            >
              {UPCOMING_BANNERS.map((item, idx) => {
                const active = idx === activeSlide;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Slide ${idx + 1}: ${item.title}`}
                    onClick={() => goToSlide(idx)}
                    className="h-11 px-1 flex items-center justify-center apple-press"
                  >
                    <motion.span
                      layout
                      transition={APPLE_SPRING_SNAPPY}
                      className={`relative block h-2 rounded-full overflow-hidden ${
                        active
                          ? 'w-10 bg-[#F8F5EE]/28'
                          : 'w-2 bg-[#F8F5EE]/45 hover:bg-[#F8F5EE]/75'
                      }`}
                    >
                      {active && (
                        <span
                          ref={progressBarRef}
                          aria-hidden="true"
                          style={{ transform: 'scaleX(0)' }}
                          className="block h-full w-full origin-left rounded-full bg-[#F8F5EE]"
                        />
                      )}
                    </motion.span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => goToSlide(activeSlide + 1, 1)}
              aria-label="Próximo slide"
              className="hidden lg:flex apple-carousel-glass apple-desktop-glass-btn w-11 h-11 rounded-full text-[#F8F5EE] items-center justify-center apple-press shrink-0"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setIsCarouselPaused((prev) => !prev)}
              aria-pressed={isCarouselPaused}
              aria-label={
                isCarouselPaused
                  ? 'Retomar carrossel de imagens'
                  : 'Pausar carrossel de imagens'
              }
              className="apple-carousel-glass apple-desktop-glass-btn w-11 h-11 rounded-full text-[#F8F5EE] hover:bg-[#132E47]/60 flex items-center justify-center apple-press shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isCarouselPaused ? (
                  <motion.span
                    key="play"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={APPLE_SPRING_SNAPPY}
                    className="flex items-center justify-center"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="pause"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={APPLE_SPRING_SNAPPY}
                    className="flex items-center justify-center"
                  >
                    <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </section>

      {/* Fluxo principal em minimalismo aberto sobre Areia */}
      <main className="max-w-6xl lg:max-w-[1240px] xl:max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14">
        {/* 2. Palavra do Dia — única por dia, atualizada automaticamente à meia-noite */}
        <section
          aria-labelledby="palavra-do-dia-titulo"
          className="py-10 sm:py-14 lg:py-20 xl:py-24 border-b border-[#132E47]/8"
        >
          <div className="max-w-3xl mx-auto lg:max-w-none lg:grid lg:grid-cols-[0.34fr_0.66fr] lg:grid-rows-[auto_1fr] lg:gap-x-16 xl:gap-x-20 lg:items-start">
            <div className="lg:col-start-1 lg:row-start-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#465E75] type-meta">
                <BookOpen className="w-4 h-4 text-[#3B86B8]" aria-hidden="true" />
                <h2 id="palavra-do-dia-titulo" className="text-[#132E47] font-semibold">
                  Palavra do Dia
                </h2>
                <span aria-hidden="true">·</span>
                <span>Hoje, {daily.formattedDate}</span>
              </div>
              <p className="hidden lg:block mt-3 text-sm leading-[1.65] text-[#465E75] max-w-[30ch]">
                Um versículo dedicado para acompanhar a sua leitura de hoje, renovado automaticamente a cada amanhecer.
              </p>
            </div>

            <div className="mt-5 lg:mt-0 lg:col-start-2 lg:row-start-1 lg:row-span-2">
              <blockquote>
                <p className="font-display italic text-[24px] sm:text-[32px] lg:text-[36px] xl:text-[40px] leading-[1.38] lg:leading-[1.32] tracking-[-0.015em] lg:tracking-[-0.02em] text-[#132E47] text-balance">
                  “{daily.verse.text}”
                </p>
                <footer className="mt-5 lg:mt-6 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <cite className="not-italic text-sm sm:text-base font-semibold text-[#3B86B8]">
                    {daily.verse.reference}
                  </cite>
                  <span aria-hidden="true" className="text-[#465E75]/50">
                    ·
                  </span>
                  <span className="text-xs sm:text-[13px] text-[#465E75] type-meta">
                    Capítulo {daily.verse.chapter}, versículo {daily.verse.verse}
                  </span>
                </footer>
              </blockquote>

              <p className="mt-4 lg:mt-5 text-[15px] sm:text-base lg:text-[17px] leading-[1.68] text-[#465E75] max-w-[58ch] lg:max-w-[60ch]">
                {daily.verse.reflection}
              </p>
            </div>

            <div className="mt-6 lg:mt-7 lg:col-start-1 lg:row-start-2 lg:self-start">
              <button
                type="button"
                onClick={handleCopyVerse}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#EFECE4]/85 text-[#132E47] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#E6E1D5] apple-press apple-desktop-lift whitespace-nowrap"
              >
                {copiedVerse ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#3B86B8]" aria-hidden="true" />
                    <span>Versículo copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#465E75]" aria-hidden="true" />
                    <span>Copiar versículo</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* 3. Amor em Ação — foto isolada em diálogo direto com o texto aberto em Areia */}
        <section
          aria-labelledby="amor-preview-titulo"
          className="py-10 sm:py-14 lg:py-20 xl:py-24 border-b border-[#132E47]/8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1.14fr_0.86fr] gap-7 lg:gap-16 xl:gap-20 items-center">
            <figure className="space-y-2.5 lg:space-y-3">
              <div className="relative rounded-[26px] lg:rounded-[30px] overflow-hidden aspect-[16/10] bg-[#EFECE4] apple-photo-frame apple-desktop-photo-zoom">
                <ResilientImage
                  src={featuredAmor.image}
                  alt={featuredAmor.imageAlt}
                  fallbackTitle="Amor em Ação"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="text-xs text-[#465E75] type-meta px-1">
                {featuredAmor.title} · {featuredAmor.reachLabel}
              </figcaption>
            </figure>

            <div className="space-y-5 lg:space-y-6 max-w-[50ch]">
              <p className="text-xs font-medium text-[#3B86B8] type-meta">
                Amor em Ação · Cuidado prático
              </p>
              <h2
                id="amor-preview-titulo"
                className="type-display-section text-[30px] sm:text-[40px] lg:text-[44px] xl:text-[48px] font-semibold text-[#132E47]"
              >
                Não só passamos a Palavra, seguimos os caminhos dEle.
              </h2>
              <p className="text-[15px] sm:text-base lg:text-[17px] leading-[1.68] text-[#465E75]">
                Das cestas com alimentos frescos à mesa fraterna nas quintas à noite e o reforço escolar para crianças, servimos nosso bairro com dignidade, sorriso aberto e mãos estendidas.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('amor')}
                  className="min-h-[48px] px-6 py-3 rounded-full apple-cta-sanctuary text-sm font-semibold inline-flex items-center gap-2 apple-press apple-desktop-lift whitespace-nowrap group"
                >
                  <span>Explorar Amor em Ação</span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Calendário da Semana — âncora serena em Azul Profundo + Essência aberta */}
        <section
          aria-labelledby="essencia-titulo"
          className="py-10 sm:py-14 lg:py-20 xl:py-24 border-b border-[#132E47]/8 space-y-10 sm:space-y-12 lg:space-y-16"
        >
          {/* Faixa editorial do Calendário */}
          <div className="rounded-[26px] lg:rounded-[30px] bg-[#132E47] text-[#F8F5EE] p-6 sm:p-9 lg:p-12 xl:p-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-12">
            <div className="max-w-xl lg:max-w-2xl space-y-2 lg:space-y-3">
              <p className="text-xs font-medium text-[#9AD0F0] type-meta flex items-center gap-2">
                <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Domingos às 09:00 e 18:30 · Quartas às 20:00</span>
              </p>
              <h2 className="type-display-section text-[26px] sm:text-[32px] lg:text-[36px] xl:text-[40px] font-semibold text-[#F8F5EE]">
                Acompanhe todos os cultos e encontros da semana
              </h2>
              <p className="text-sm sm:text-[15px] lg:text-base leading-[1.62] text-[#F8F5EE]/80 max-w-[54ch]">
                Consulte horários de cultos, reuniões de oração, jovens e encontros nos lares — tudo organizado por dia e hora.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('calendario')}
              className="w-full lg:w-auto min-h-[48px] lg:min-h-[52px] px-6 lg:px-7 py-3 rounded-full bg-[#F8F5EE] text-[#132E47] hover:bg-[#FFFDF9] text-sm font-semibold inline-flex items-center justify-center gap-2.5 shrink-0 apple-press apple-desktop-lift whitespace-nowrap group"
            >
              <span>Abrir calendário</span>
              <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>

          {/* Nossa Essência — mini cards interativos (1º aberto como convite visual) */}
          <div className="space-y-6 lg:space-y-8">
            <div className="max-w-2xl lg:max-w-3xl space-y-1.5 lg:space-y-2">
              <p className="text-xs font-medium text-[#465E75] type-meta">O que preservamos</p>
              <h2
                id="essencia-titulo"
                className="type-display-section text-[28px] sm:text-[36px] lg:text-[42px] xl:text-[46px] font-semibold text-[#132E47]"
              >
                Mais que um culto, uma família com quem você pode contar.
              </h2>
              <p className="text-[15px] lg:text-base text-[#465E75]">
                Toque em cada pilar para conhecer o que guia a nossa casa.
              </p>
            </div>

            <div
              className={`grid gap-3 sm:gap-4 lg:gap-5 ${
                openEssenceId
                  ? 'grid-cols-2 lg:grid-cols-12 lg:grid-flow-dense lg:items-stretch'
                  : 'grid-cols-1 sm:grid-cols-3'
              }`}
            >
              {ESSENCE_PILLARS.map((pillar) => {
                const isOpen = openEssenceId === pillar.id;

                return (
                  <motion.div
                    key={pillar.id}
                    layout
                    transition={APPLE_SPRING}
                    className={`rounded-[22px] lg:rounded-[26px] overflow-hidden transition-colors duration-200 ${
                      isOpen
                        ? 'col-span-2 lg:col-start-1 lg:col-span-7 lg:row-start-1 lg:row-span-2 bg-[#132E47] text-[#F8F5EE] p-5 sm:p-6 lg:p-9 xl:p-10 lg:flex lg:flex-col lg:justify-between shadow-[0_18px_40px_-24px_rgba(19,46,71,0.45)]'
                        : `col-span-1 ${
                            openEssenceId ? 'lg:col-start-8 lg:col-span-5' : ''
                          } bg-[#FFFDF9] text-[#132E47] border border-[#132E47]/8 hover:border-[#3B86B8]/40 apple-desktop-lift`
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenEssenceId((prev) => (prev === pillar.id ? null : pillar.id))
                      }
                      className={`w-full text-left flex apple-press ${
                        isOpen
                          ? 'items-center min-h-[36px]'
                          : 'flex-col justify-between gap-3 min-h-[104px] sm:min-h-[112px] lg:min-h-[128px] lg:h-full p-4 lg:p-6'
                      }`}
                    >
                      <div className="w-full flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span
                            className={`block text-[11px] font-semibold type-meta ${
                              isOpen ? 'text-[#9AD0F0]' : 'text-[#3B86B8]'
                            }`}
                          >
                            {pillar.indexLabel}
                          </span>
                          <span
                            className={`block mt-1 font-display font-semibold leading-snug ${
                              isOpen
                                ? 'text-lg sm:text-xl lg:text-2xl text-[#F8F5EE]'
                                : 'text-sm sm:text-base lg:text-lg text-[#132E47]'
                            }`}
                          >
                            {pillar.title}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`w-7 h-7 lg:w-8 lg:h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isOpen
                              ? 'bg-[#F8F5EE]/15 text-[#F8F5EE]'
                              : 'bg-[#F8F5EE] text-[#3B86B8]'
                          }`}
                        >
                          {isOpen ? (
                            <Minus className="w-3.5 h-3.5" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.p
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={APPLE_SPRING_SNAPPY}
                          className="mt-3.5 lg:mt-6 pt-3.5 lg:pt-5 border-t border-[#F8F5EE]/14 text-sm sm:text-[15px] lg:text-base leading-[1.68] lg:leading-[1.72] text-[#F8F5EE]/90 max-w-[66ch] lg:max-w-[54ch]"
                        >
                          {pillar.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Ministérios — rolagem lateral fluida, espaçamento equilibrado e painel deslizante Apple */}
        <MinistriesSection
          interestedMinistries={interestedMinistries}
          onToggleMinistryInterest={onToggleMinistryInterest}
        />

        {/* 6. Principais Perguntas — design editorial limpo com divisores sutis sobre Areia */}
        <section
          aria-labelledby="faq-titulo"
          className="py-10 sm:py-14 lg:py-20 xl:py-24 border-b border-[#132E47]/8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[0.76fr_1.24fr] gap-8 lg:gap-16 xl:gap-20 items-start">
            <div className="lg:sticky lg:top-12 space-y-2.5 lg:space-y-3">
              <p className="text-xs font-medium text-[#465E75] type-meta">Primeira visita</p>
              <h2
                id="faq-titulo"
                className="type-display-section text-[28px] sm:text-[36px] lg:text-[42px] xl:text-[46px] font-semibold text-[#132E47]"
              >
                Principais perguntas sobre a igreja
              </h2>
              <p className="text-[15px] lg:text-base leading-[1.65] text-[#465E75] max-w-[38ch]">
                Toque em qualquer pergunta para abrir a resposta com tranquilidade e sem pressa.
              </p>
            </div>

            <div className="divide-y divide-[#132E47]/10 border-t border-b border-[#132E47]/10">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;

                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId((prev) => (prev === item.id ? null : item.id))}
                      className="w-full min-h-[62px] py-4 lg:py-5 text-left flex items-center justify-between gap-4 group apple-press"
                    >
                      <span className="text-base sm:text-[17px] lg:text-[18px] font-semibold text-[#132E47] group-hover:text-[#3B86B8] transition-colors leading-snug">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#465E75] shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[#3B86B8]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={APPLE_SPRING}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 lg:pb-6 pt-0.5 text-[15px] lg:text-base leading-[1.68] text-[#465E75] max-w-[58ch] lg:max-w-[62ch]">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Blog da Igreja — pilha editorial em camadas estilo Apple Today (card abre direto o post; CTA abre o blog) */}
        <BlogPreviewSection
          onOpenBlog={() => onNavigate('blog')}
          onOpenPost={onOpenBlogPost}
        />

        {/* 8. Venha nos visitar — foto arquitetônica isolada dialogando com endereço e CTA Maps */}
        <section aria-labelledby="localizacao-titulo" className="py-10 sm:py-14 lg:py-20 xl:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-7 lg:gap-16 xl:gap-20 items-center">
            <div className="relative rounded-[26px] lg:rounded-[30px] overflow-hidden aspect-[16/10] bg-[#EFECE4] apple-photo-frame apple-desktop-photo-zoom">
              <ResilientImage
                src={CHURCH_LOCATION.image}
                alt={CHURCH_LOCATION.imageAlt}
                fallbackTitle={CHURCH_LOCATION.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-5 lg:space-y-6 max-w-[48ch]">
              <p className="text-xs font-medium text-[#3B86B8] type-meta">
                {CHURCH_LOCATION.serviceHours}
              </p>
              <h2
                id="localizacao-titulo"
                className="type-display-section text-[30px] sm:text-[40px] lg:text-[44px] xl:text-[48px] font-semibold text-[#132E47]"
              >
                Venha nos visitar
              </h2>
              <p className="text-[15px] sm:text-base lg:text-[17px] leading-[1.68] text-[#465E75]">
                {CHURCH_LOCATION.welcomeMessage}
              </p>

              <div className="pt-4 border-t border-[#132E47]/10 space-y-1.5">
                <p className="text-sm sm:text-[15px] font-semibold text-[#132E47] flex items-start gap-2">
                  <MapPin
                    className="w-4 h-4 text-[#3B86B8] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{CHURCH_LOCATION.addressLine1}</span>
                </p>
                <p className="text-xs sm:text-sm text-[#465E75] pl-6">
                  {CHURCH_LOCATION.addressLine2}
                </p>
              </div>

              <div className="pt-2">
                <a
                  href={CHURCH_LOCATION.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto min-h-[50px] rounded-full apple-cta-sanctuary text-sm font-semibold px-7 py-3 inline-flex items-center justify-center gap-2.5 apple-press apple-desktop-lift whitespace-nowrap"
                >
                  <span>Abrir no Google Maps</span>
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Rodapé silencioso */}
      <footer className="border-t border-[#132E47]/8">
        <div className="max-w-6xl lg:max-w-[1240px] xl:max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-8 lg:py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#465E75]">
          <p>
            <span className="font-display font-semibold text-[#132E47]">Santuário da Fé</span> · Comunidade, acolhimento e adoração na prática.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('calendario')}
              className="min-h-[44px] text-xs font-semibold text-[#132E47] hover:text-[#3B86B8] transition-colors whitespace-nowrap"
            >
              Calendário
            </button>
            <button
              type="button"
              onClick={() => onNavigate('amor')}
              className="min-h-[44px] text-xs font-semibold text-[#132E47] hover:text-[#3B86B8] transition-colors whitespace-nowrap"
            >
              Amor em Ação
            </button>
            <button
              type="button"
              onClick={() => onNavigate('blog')}
              className="min-h-[44px] text-xs font-semibold text-[#132E47] hover:text-[#3B86B8] transition-colors whitespace-nowrap"
            >
              Blog
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
