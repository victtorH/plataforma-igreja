import { useCallback, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, ChevronRight, Clock } from 'lucide-react';
import { BLOG_ARTICLES, type BlogArticle } from '../../data/churchData';
import { APPLE_SPRING, APPLE_SPRING_SNAPPY } from '../../lib/appleMotion';
import { formatBlogHeaderDate, resolveCarouselIndexFromScroll } from '../../lib/blogEngine';
import { ResilientImage } from '../ui/ResilientImage';

interface BlogPageProps {
  onSelectPost: (postId: string) => void;
  onBackHome: () => void;
}

export function BlogPage({ onSelectPost, onBackHome }: BlogPageProps) {
  const headerDate = formatBlogHeaderDate(new Date());
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const heroRailRef = useRef<HTMLDivElement | null>(null);
  const heroCardRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const heroPosts = BLOG_ARTICLES.filter((a) => a.presentationVariant === 'hero-carousel');
  const portraitPost = BLOG_ARTICLES.find((a) => a.presentationVariant === 'editorial-portrait');
  const compactPosts = BLOG_ARTICLES.filter((a) => a.presentationVariant === 'compact-row');
  const widePost = BLOG_ARTICLES.find((a) => a.presentationVariant === 'cinematic-wide');

  const handleHeroRailScroll = useCallback(() => {
    const rail = heroRailRef.current;
    const firstCard = heroCardRefs.current[0];
    if (!rail || !firstCard) return;
    const stride = firstCard.offsetWidth + 16; // largura do card + gap-4
    const nextIdx = resolveCarouselIndexFromScroll(rail.scrollLeft, stride, heroPosts.length);
    setActiveHeroIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  }, [heroPosts.length]);

  const scrollToHeroCard = (index: number) => {
    setActiveHeroIdx(index);
    const card = heroCardRefs.current[index];
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }
  };

  const renderHeroCard = (article: BlogArticle, index: number) => (
    <button
      key={article.id}
      ref={(el) => {
        heroCardRefs.current[index] = el;
      }}
      type="button"
      onClick={() => onSelectPost(article.id)}
      aria-label={`Ler artigo: ${article.title}`}
      className={`group relative text-left shrink-0 snap-start rounded-[30px] lg:rounded-[32px] overflow-hidden bg-[#132E47] apple-photo-frame apple-press apple-desktop-photo-zoom apple-desktop-lift focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B86B8] ${
        index === 0
          ? 'w-[81vw] max-w-[324px] aspect-[4/4.45] lg:w-full lg:max-w-none lg:aspect-[16/11]'
          : 'w-[81vw] max-w-[324px] aspect-[4/4.45] lg:w-full lg:max-w-none lg:aspect-auto lg:h-full'
      }`}
    >
      <ResilientImage
        src={article.coverImage}
        alt={article.coverAlt}
        fallbackTitle={article.title}
        className="w-full h-full object-cover"
      />

      {/* Scrim editorial medido para contraste AAA do texto sobre fotografia */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0D1E30]/92 via-[#0D1E30]/42 to-[#0D1E30]/12"
      />

      {/* Seta sutil no topo direito (sem foto de usuário) */}
      <div className="absolute top-4 right-4 sm:top-5 sm:right-5">
        <span
          aria-hidden="true"
          className="w-10 h-10 rounded-full apple-carousel-glass text-[#F8F5EE] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        >
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>

      {/* Categoria, título e tempo de leitura ancorados no scrim escuro de alto contraste */}
      <div className="absolute inset-x-6 bottom-6 sm:inset-x-6 sm:bottom-6 lg:inset-x-7 lg:bottom-7 space-y-2.5">
        <p className="text-[11px] sm:text-xs font-semibold text-[#9AD0F0] type-meta">
          {article.category}
        </p>
        <h2 className="font-display font-semibold text-[23px] sm:text-[26px] lg:text-[30px] leading-[1.16] tracking-[-0.02em] text-[#F8F5EE] text-balance">
          {article.title}
        </h2>
        <div className="flex items-center gap-2 text-xs text-[#F8F5EE]/84 type-meta pt-0.5">
          <Clock className="w-3.5 h-3.5 shrink-0 opacity-85" aria-hidden="true" />
          <span>{article.readTime}</span>
          <span aria-hidden="true">·</span>
          <span>{article.publishedLabel}</span>
        </div>
      </div>
    </button>
  );

  return (
    <div className="min-h-dvh bg-[#F8F5EE] text-[#132E47] pb-20 sm:pb-24">
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={APPLE_SPRING}
        className="max-w-6xl lg:max-w-[1240px] xl:max-w-[1320px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-14 pt-6 sm:pt-8 lg:pt-12"
      >
        {/* Retorno silencioso para a Home — sem nav bar e sem foto de usuário */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[44px] -ml-2.5 px-2.5 rounded-xl text-xs font-semibold text-[#465E75] hover:text-[#132E47] active:bg-[#EFECE4]/80 inline-flex items-center gap-1.5 apple-press whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Voltar ao início</span>
          </button>
        </div>

        {/* Cabeçalho editorial inspirado na referência (data sutil + título Blog, sem avatar) */}
        <header className="mt-5 sm:mt-6 lg:mt-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3.5 lg:gap-12">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#3B86B8] type-meta">{headerDate}</p>
            <h1 className="type-display-hero text-[40px] sm:text-[48px] lg:text-[56px] font-semibold text-[#132E47]">
              Blog
            </h1>
          </div>
          <p className="text-[15.5px] sm:text-base leading-[1.68] text-[#465E75] max-w-[42ch] lg:pb-1">
            Reflexões bíblicas, cuidado com o lar e palavras serenas para acompanhar os seus dias.
          </p>
        </header>

        {/* Faixa 1 — Carrossel fotográfico horizontal com espiada lateral e indicador sincronizado no mobile */}
        <section aria-label="Destaques principais do blog" className="mt-8 sm:mt-9 lg:mt-10">
          <div
            ref={heroRailRef}
            onScroll={handleHeroRailScroll}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-6 no-scrollbar -mx-6 px-6 pb-3 lg:mx-0 lg:px-0 lg:pb-0 lg:grid lg:grid-cols-[1.35fr_0.95fr] lg:gap-7 lg:overflow-visible"
          >
            {heroPosts.map((article, idx) => renderHeroCard(article, idx))}
          </div>

          {/* Indicador tátil de posição exclusivo do mobile (Apple Wayfinding §16) */}
          <div className="mt-2.5 flex items-center justify-between lg:hidden">
            <div
              className="flex items-center gap-1.5"
              role="tablist"
              aria-label="Selecionar destaque principal"
            >
              {heroPosts.map((article, idx) => {
                const isActive = idx === activeHeroIdx;
                return (
                  <button
                    key={article.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Destaque ${idx + 1}: ${article.title}`}
                    onClick={() => scrollToHeroCard(idx)}
                    className="min-h-[44px] px-1 flex items-center justify-center apple-press"
                  >
                    <motion.span
                      layout
                      transition={APPLE_SPRING_SNAPPY}
                      className={`block h-1.5 rounded-full ${
                        isActive ? 'w-7 bg-[#132E47]' : 'w-2 bg-[#132E47]/22'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-medium text-[#465E75] type-meta">
              0{activeHeroIdx + 1} / 0{heroPosts.length} · Deslize para o lado
            </span>
          </div>
        </section>

        {/* Faixa 2 — Composição fotográfica assimétrica (retrato vertical + lista compacta estilo Popular) */}
        <section
          aria-labelledby="blog-leituras-titulo"
          className="mt-10 sm:mt-14 lg:mt-16 pt-9 sm:pt-10 border-t border-[#132E47]/8"
        >
          <div className="flex items-baseline justify-between gap-4 mb-7 lg:mb-8">
            <h2
              id="blog-leituras-titulo"
              className="type-display-section text-[26px] sm:text-[30px] lg:text-[34px] font-semibold text-[#132E47]"
            >
              Leituras em destaque
            </h2>
            <span className="text-xs font-medium text-[#465E75] type-meta">
              {BLOG_ARTICLES.length} artigos
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-start">
            {/* Destaque vertical 3:4 — quebra a padronização com fotografia retrato + tipografia aberta */}
            {portraitPost && (
              <div className="lg:col-span-6">
                <button
                  type="button"
                  onClick={() => onSelectPost(portraitPost.id)}
                  aria-label={`Ler artigo: ${portraitPost.title}`}
                  className="group w-full text-left block apple-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B86B8] rounded-[28px]"
                >
                  <div className="relative rounded-[28px] lg:rounded-[30px] overflow-hidden aspect-[4/4.6] sm:aspect-[4/4.3] bg-[#EFECE4] apple-photo-frame apple-desktop-photo-zoom">
                    <ResilientImage
                      src={portraitPost.coverImage}
                      alt={portraitPost.coverAlt}
                      fallbackTitle={portraitPost.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-5 sm:mt-5 px-0.5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-medium type-meta">
                      <span className="font-semibold text-[#3B86B8]">{portraitPost.category}</span>
                      <span aria-hidden="true" className="text-[#465E75]/45">
                        ·
                      </span>
                      <span className="text-[#465E75]">{portraitPost.readTime}</span>
                    </div>
                    <h3 className="font-display font-semibold text-[25px] sm:text-[28px] leading-[1.18] tracking-[-0.018em] text-[#132E47] group-hover:text-[#3B86B8] transition-colors text-balance">
                      {portraitPost.title}
                    </h3>
                    <p className="text-[15px] sm:text-[15.5px] leading-[1.68] text-[#465E75] max-w-[46ch]">
                      {portraitPost.excerpt}
                    </p>
                  </div>
                </button>
              </div>
            )}

            {/* Coluna compacta inspirada na área "Popular" da referência (miniaturas quadradas + feedback imediato ao toque) */}
            <div className="lg:col-span-6 lg:pt-1">
              <p className="text-xs font-semibold text-[#465E75] type-meta mb-4">
                Mais lidos da semana
              </p>
              <div className="divide-y divide-[#132E47]/10 border-y border-[#132E47]/10">
                {compactPosts.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => onSelectPost(article.id)}
                    aria-label={`Ler artigo: ${article.title}`}
                    className="group w-full py-5 -mx-2.5 px-2.5 rounded-[22px] text-left flex items-center gap-4 sm:gap-5 active:bg-[#EFECE4]/80 apple-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B86B8]"
                  >
                    <div className="w-[88px] h-[88px] sm:w-[104px] sm:h-[104px] rounded-[20px] sm:rounded-[22px] overflow-hidden shrink-0 bg-[#EFECE4] apple-photo-frame apple-desktop-photo-zoom">
                      <ResilientImage
                        src={article.coverImage}
                        alt={article.coverAlt}
                        fallbackTitle={article.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-[11px] sm:text-xs font-semibold text-[#3B86B8] type-meta">
                        {article.category}
                      </p>
                      <h3 className="font-display font-semibold text-[18.5px] sm:text-[21px] leading-[1.22] tracking-[-0.014em] text-[#132E47] group-hover:text-[#3B86B8] transition-colors text-balance">
                        {article.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-[#465E75] type-meta pt-0.5">
                        <Clock className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
                        <span>{article.readTime}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.publishedLabel}</span>
                      </div>
                    </div>
                    <ChevronRight
                      className="w-4 h-4 text-[#465E75]/65 group-hover:text-[#3B86B8] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>

              {/* Nota editorial calma para equilibrar ritmo sem criar card artificial */}
              <div className="mt-7 lg:mt-8 pt-2 space-y-2">
                <p className="text-xs font-medium text-[#3B86B8] type-meta">
                  Curadoria Santuário da Fé
                </p>
                <p className="text-[14.5px] sm:text-[15px] leading-[1.7] text-[#465E75] max-w-[46ch]">
                  Cada leitura nasce das conversas reais da nossa igreja — pensada para ser lida sem pressa, no celular ou no café da manhã.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Faixa 3 — Encerramento panorâmico 16:9 (terceira proporção fotográfica distinta) */}
        {widePost && (
          <section
            aria-label="Leitura panorâmica em destaque"
            className="mt-14 sm:mt-16 lg:mt-20 pt-10 sm:pt-10 border-t border-[#132E47]/8"
          >
            <button
              type="button"
              onClick={() => onSelectPost(widePost.id)}
              aria-label={`Ler artigo: ${widePost.title}`}
              className="group w-full text-left grid grid-cols-1 lg:grid-cols-[1.28fr_0.72fr] gap-6 lg:gap-12 items-center apple-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B86B8] rounded-[28px]"
            >
              <div className="relative rounded-[28px] lg:rounded-[32px] overflow-hidden aspect-[16/10] lg:aspect-[16/9] bg-[#132E47] apple-photo-frame apple-desktop-photo-zoom">
                <ResilientImage
                  src={widePost.coverImage}
                  alt={widePost.coverAlt}
                  fallbackTitle={widePost.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-3.5 lg:space-y-4 px-0.5">
                <div className="flex items-center gap-2 text-xs font-medium type-meta">
                  <span className="font-semibold text-[#3B86B8]">{widePost.category}</span>
                  <span aria-hidden="true" className="text-[#465E75]/45">
                    ·
                  </span>
                  <span className="text-[#465E75]">{widePost.readTime}</span>
                </div>
                <h2 className="type-display-section text-[26px] sm:text-[32px] lg:text-[34px] font-semibold text-[#132E47] group-hover:text-[#3B86B8] transition-colors">
                  {widePost.title}
                </h2>
                <p className="text-[15px] sm:text-base leading-[1.68] text-[#465E75] max-w-[44ch]">
                  {widePost.excerpt}
                </p>
                <span className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#132E47] group-hover:text-[#3B86B8] transition-colors">
                  <span>Ler reflexão completa</span>
                  <ArrowUpRight
                    className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          </section>
        )}
      </motion.main>
    </div>
  );
}

