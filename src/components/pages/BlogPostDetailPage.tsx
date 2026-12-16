import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowLeft, BookOpen, Check, ChevronLeft, Clock, Share2 } from 'lucide-react';
import { BLOG_ARTICLES, type BlogArticle } from '../../data/churchData';
import { APPLE_SPRING } from '../../lib/appleMotion';
import { formatBlogSharePayload, getRelatedArticles } from '../../lib/blogEngine';
import { ResilientImage } from '../ui/ResilientImage';

interface BlogPostDetailPageProps {
  article: BlogArticle;
  /** Sempre retorna para a página principal do Blog (regra confirmada). */
  onBackToBlog: () => void;
  onSelectPost: (postId: string) => void;
}

export function BlogPostDetailPage({
  article,
  onBackToBlog,
  onSelectPost,
}: BlogPostDetailPageProps) {
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'copied' | 'shared'>('idle');
  const [largeReadingText, setLargeReadingText] = useState(false);
  const reducedMotion = Boolean(useReducedMotion());
  const relatedPosts = getRelatedArticles(BLOG_ARTICLES, article.id, 2);

  // Progresso contínuo de leitura (compositor-only scaleX) + paralaxe sutil na capa (Apple Design §1 e §12)
  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });
  const heroParallaxY = useTransform(scrollY, [0, 360], [0, reducedMotion ? 0 : 48]);
  const heroParallaxScale = useTransform(scrollY, [0, 360], [1, reducedMotion ? 1 : 1.05]);

  useEffect(() => {
    setShareFeedback('idle');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [article.id]);

  const handleShare = async () => {
    const baseUrl = typeof window !== 'undefined' ? window.location.href : '';
    const payload = formatBlogSharePayload(article, baseUrl);

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.url,
        });
        setShareFeedback('shared');
        window.setTimeout(() => setShareFeedback('idle'), 2400);
        return;
      }
    } catch {
      // Usuário cancelou ou navegador bloqueou share nativo -> fallback para cópia
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(payload.clipboardText);
      }
    } catch {
      // Fallback silencioso
    }
    setShareFeedback('copied');
    window.setTimeout(() => setShareFeedback('idle'), 2400);
  };

  return (
    <div className="min-h-dvh bg-[#F8F5EE] text-[#132E47] pb-20 sm:pb-24">
      {/* Linha capilar de progresso de leitura no topo da viewport (2.5px, sem barra pesada) */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-[2.5px] z-40 pointer-events-none bg-transparent"
      >
        <motion.div
          data-testid="blog-reading-progress"
          style={{ scaleX: reducedMotion ? scrollYProgress : smoothProgress }}
          className="h-full w-full origin-left bg-[#3B86B8]"
        />
      </div>

      <motion.article
        key={article.id}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={APPLE_SPRING}
        className="w-full"
      >
        {/* Capa fotográfica superior — sangria total com paralaxe sutil no mobile e moldura ampla no desktop */}
        <div className="lg:max-w-[1160px] lg:mx-auto lg:px-10 lg:pt-8">
          <div className="relative w-full aspect-[4/4.2] sm:aspect-[16/10] max-h-[55dvh] lg:max-h-[540px] lg:aspect-[21/10] overflow-hidden bg-[#132E47] lg:rounded-[34px] lg:apple-photo-frame">
            <motion.div
              style={{ y: heroParallaxY, scale: heroParallaxScale }}
              className="w-full h-full will-change-transform"
            >
              <ResilientImage
                src={article.coverImage}
                alt={article.coverAlt}
                fallbackTitle={article.title}
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* Vinheta sutil no topo para legibilidade perfeita dos botões flutuantes translúcidos */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0D1E30]/50 via-[#0D1E30]/18 to-transparent"
            />

            {/* Controles flutuantes ancorados na capa (sem nav bar, sem obstruir o texto durante a leitura) */}
            <div className="absolute top-4 inset-x-4 sm:top-6 sm:inset-x-6 z-20 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onBackToBlog}
                aria-label="Voltar para o blog"
                className="apple-carousel-glass apple-desktop-glass-btn w-11 h-11 rounded-full text-[#F8F5EE] flex items-center justify-center apple-press shrink-0"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label={
                  shareFeedback === 'copied'
                    ? 'Link do artigo copiado'
                    : 'Compartilhar artigo'
                }
                className="apple-carousel-glass apple-desktop-glass-btn min-w-[44px] h-11 px-3.5 rounded-full text-[#F8F5EE] inline-flex items-center justify-center gap-2 text-xs font-semibold apple-press shrink-0 whitespace-nowrap"
              >
                {shareFeedback === 'idle' ? (
                  <>
                    <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Compartilhar</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 shrink-0 text-[#9AD0F0]" aria-hidden="true" />
                    <span>{shareFeedback === 'copied' ? 'Link copiado' : 'Compartilhado'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Folha editorial sobreposta (inspirada na tela direita da referência) com margens generosas de livro no mobile */}
        <div className="relative z-10 -mt-10 sm:-mt-12 lg:-mt-16 max-w-[820px] mx-auto bg-[#F8F5EE] rounded-t-[34px] sm:rounded-t-[36px] lg:rounded-[36px] px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 lg:pt-12">
          {/* Cabeçalho do artigo — sem foto de usuário e sem pílulas */}
          <header className="space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#3B86B8] type-meta">
                {article.category}
              </p>

              {/* Ajuste silencioso de conforto de leitura (Apple Dynamic Type §15) */}
              <button
                type="button"
                aria-pressed={largeReadingText}
                aria-label={
                  largeReadingText
                    ? 'Voltar para tamanho padrão do texto'
                    : 'Aumentar tamanho do texto para leitura'
                }
                onClick={() => setLargeReadingText((prev) => !prev)}
                className={`min-h-[44px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 apple-press transition-colors whitespace-nowrap ${
                  largeReadingText
                    ? 'bg-[#132E47] text-[#F8F5EE]'
                    : 'bg-[#EFECE4]/90 text-[#132E47] hover:bg-[#E5E0D4]'
                }`}
              >
                <span className="text-[11px] opacity-75">A</span>
                <span className="text-[14px] leading-none">A</span>
                <span className="text-[11px] font-medium opacity-85 ml-0.5">
                  {largeReadingText ? 'Maior' : 'Texto'}
                </span>
              </button>
            </div>

            <h1 className="type-display-section text-[30px] sm:text-[38px] lg:text-[44px] font-semibold text-[#132E47]">
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs sm:text-[13px] text-[#465E75] type-meta">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#132E47]">
                <Clock className="w-3.5 h-3.5 text-[#3B86B8] shrink-0" aria-hidden="true" />
                <span>{article.readTime}</span>
              </span>
              <span aria-hidden="true" className="text-[#465E75]/45">
                ·
              </span>
              <span>{article.publishedLabel}</span>
              <span aria-hidden="true" className="hidden sm:inline text-[#465E75]/45">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#3B86B8] shrink-0" aria-hidden="true" />
                <span>{article.scriptureHint}</span>
              </span>
            </div>
          </header>

          {/* Corpo completo de leitura longa com ritmo calmo no mobile */}
          <div className="mt-8 sm:mt-9 pt-8 border-t border-[#132E47]/10 space-y-6">
            <p
              className={`font-medium text-[#132E47] max-w-[64ch] transition-[font-size] duration-200 ${
                largeReadingText
                  ? 'text-[19px] sm:text-[21px] leading-[1.72]'
                  : 'text-[17.5px] sm:text-[19px] leading-[1.74]'
              }`}
            >
              {article.leadParagraph}
            </p>

            {/* Citação bíblica editorial com divisores finos (sem barra lateral grossa) */}
            <blockquote className="my-9 py-7 border-y border-[#132E47]/10 space-y-3">
              <p
                className={`font-display italic tracking-[-0.012em] text-[#132E47] text-balance ${
                  largeReadingText
                    ? 'text-[23px] sm:text-[27px] leading-[1.44]'
                    : 'text-[21px] sm:text-[25px] leading-[1.44]'
                }`}
              >
                “{article.scriptureQuote}”
              </p>
              <footer className="text-xs sm:text-sm font-semibold text-[#3B86B8] type-meta">
                {article.scriptureHint}
              </footer>
            </blockquote>

            {article.sections.map((section, idx) => (
              <section key={section.heading ?? idx} className="space-y-4 pt-2">
                {section.heading && (
                  <h2 className="font-display font-semibold text-[23px] sm:text-[26px] leading-[1.24] tracking-[-0.016em] text-[#132E47] text-balance">
                    {section.heading}
                  </h2>
                )}
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className={`text-[#465E75] max-w-[66ch] transition-[font-size] duration-200 ${
                      largeReadingText
                        ? 'text-[18px] sm:text-[19.5px] leading-[1.82]'
                        : 'text-[16px] sm:text-[17px] leading-[1.78]'
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}

            {/* Nota de encerramento calma sobre Marfim + botão de compartilhamento na zona do polegar */}
            <div className="mt-12 rounded-[26px] bg-[#FFFDF9] border border-[#132E47]/8 p-6 sm:p-8 space-y-4">
              <p className="text-xs font-semibold text-[#3B86B8] type-meta">
                Para levar na semana
              </p>
              <p
                className={`text-[#132E47] max-w-[58ch] ${
                  largeReadingText
                    ? 'text-[17.5px] leading-[1.75]'
                    : 'text-[15.5px] sm:text-base leading-[1.72]'
                }`}
              >
                {article.closingReflection}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-full apple-cta-sanctuary text-sm font-semibold inline-flex items-center justify-center gap-2.5 apple-press apple-desktop-lift whitespace-nowrap"
                >
                  {shareFeedback === 'idle' ? (
                    <>
                      <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Compartilhar esta leitura</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {shareFeedback === 'copied'
                          ? 'Link copiado para compartilhar'
                          : 'Leitura compartilhada'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Continue lendo — 2 leituras sugeridas + retorno na zona do polegar */}
          <aside
            aria-labelledby="continue-lendo-titulo"
            className="mt-14 pt-9 border-t border-[#132E47]/10"
          >
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2
                id="continue-lendo-titulo"
                className="font-display font-semibold text-[22px] sm:text-[24px] text-[#132E47]"
              >
                Continue lendo
              </h2>
              <button
                type="button"
                onClick={onBackToBlog}
                className="min-h-[44px] px-2 text-xs font-semibold text-[#3B86B8] hover:text-[#132E47] transition-colors whitespace-nowrap"
              >
                Ver todo o blog
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {relatedPosts.map((related) => (
                <button
                  key={related.id}
                  type="button"
                  onClick={() => onSelectPost(related.id)}
                  aria-label={`Ler próximo artigo: ${related.title}`}
                  className="group text-left flex items-center gap-4 p-3.5 rounded-[22px] bg-[#FFFDF9] border border-[#132E47]/8 hover:border-[#3B86B8]/40 active:bg-[#EFECE4]/70 apple-press apple-desktop-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B86B8]"
                >
                  <div className="w-[82px] h-[82px] rounded-[16px] overflow-hidden shrink-0 bg-[#EFECE4] apple-desktop-photo-zoom">
                    <ResilientImage
                      src={related.coverImage}
                      alt={related.coverAlt}
                      fallbackTitle={related.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#3B86B8] type-meta">
                      {related.category}
                    </p>
                    <h3 className="font-display font-semibold text-[16px] leading-snug text-[#132E47] group-hover:text-[#3B86B8] transition-colors line-clamp-2">
                      {related.title}
                    </h3>
                    <p className="text-[11.5px] text-[#465E75] type-meta">{related.readTime}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Retorno confortável na zona natural do polegar ao final da leitura */}
            <div className="mt-8">
              <button
                type="button"
                onClick={onBackToBlog}
                className="w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-full bg-[#EFECE4]/90 text-[#132E47] hover:bg-[#E5E0D4] text-sm font-semibold inline-flex items-center justify-center gap-2 apple-press apple-desktop-lift whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Voltar para todos os artigos</span>
              </button>
            </div>
          </aside>
        </div>
      </motion.article>
    </div>
  );
}

