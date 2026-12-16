/**
 * Pure routing, gesture hysteresis, related-reading, and sharing logic for the church Blog.
 */

export type SiteRoutePage = 'inicio' | 'calendario' | 'amor' | 'blog' | 'blog-post';

export interface ParsedSiteRoute {
  page: SiteRoutePage;
  postId: string | null;
}

/**
 * Parses URL hash into active page and optional blog post ID.
 */
export function parseSiteRoute(rawHash: string): ParsedSiteRoute {
  const clean = rawHash.replace(/^#/, '').trim();
  if (clean === 'calendario') {
    return { page: 'calendario', postId: null };
  }
  if (clean === 'amor-em-acao') {
    return { page: 'amor', postId: null };
  }
  if (clean === 'blog') {
    return { page: 'blog', postId: null };
  }
  if (clean.startsWith('blog/')) {
    const slug = decodeURIComponent(clean.slice('blog/'.length)).trim();
    if (slug.length > 0) {
      return { page: 'blog-post', postId: slug };
    }
    return { page: 'blog', postId: null };
  }
  return { page: 'inicio', postId: null };
}

/**
 * Builds normalized URL hash for a route target.
 */
export function buildSiteHash(page: SiteRoutePage, postId?: string | null): string {
  if (page === 'calendario') return '#calendario';
  if (page === 'amor') return '#amor-em-acao';
  if (page === 'blog') return '#blog';
  if (page === 'blog-post' && postId) return `#blog/${encodeURIComponent(postId)}`;
  return '#inicio';
}

/**
 * Apple Design §10 tap hysteresis: distinguishes an intentional card tap from a swipe/drag.
 */
export function isTapGesture(
  offsetX: number,
  offsetY: number,
  hysteresisPx = 10
): boolean {
  return Math.hypot(offsetX, offsetY) < hysteresisPx;
}

/**
 * Returns up to `limit` related articles following the active article in circular order.
 */
export function getRelatedArticles<T extends { id: string }>(
  articles: readonly T[],
  currentId: string,
  limit = 2
): T[] {
  if (articles.length <= 1 || limit <= 0) return [];
  const currentIdx = articles.findIndex((item) => item.id === currentId);
  const startIdx = currentIdx >= 0 ? currentIdx : 0;
  const result: T[] = [];
  for (let step = 1; step < articles.length && result.length < limit; step += 1) {
    const candidate = articles[(startIdx + step) % articles.length];
    if (candidate && candidate.id !== currentId) {
      result.push(candidate);
    }
  }
  return result;
}

/**
 * Formats share payload for Web Share API and clipboard fallback.
 */
export function formatBlogSharePayload(
  article: { id: string; title: string; excerpt: string },
  baseUrl?: string
): { title: string; text: string; url: string; clipboardText: string } {
  const cleanBase = (baseUrl ?? '').split('#')[0];
  const hash = buildSiteHash('blog-post', article.id);
  const url = cleanBase ? `${cleanBase}${hash}` : hash;
  const text = `${article.title} — ${article.excerpt}`;
  return {
    title: `${article.title} · Blog Santuário da Fé`,
    text,
    url,
    clipboardText: `${article.title}\n${article.excerpt}\n${url}`,
  };
}

/**
 * Formats a calm Portuguese editorial date label for the Blog header (e.g. "Terça, 15 de dezembro").
 */
export function formatBlogHeaderDate(date: Date): string {
  const weekdays = [
    'Domingo',
    'Segunda',
    'Terça',
    'Quarta',
    'Quinta',
    'Sexta',
    'Sábado',
  ];
  const months = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ];
  return `${weekdays[date.getDay()]}, ${date.getDate()} de ${months[date.getMonth()]}`;
}

/**
 * Computes normalized [0..1] reading progress from vertical scroll metrics.
 */
export function clampReadingProgress(scrollTop: number, scrollableHeight: number): number {
  if (scrollableHeight <= 0) return 0;
  return Math.max(0, Math.min(1, scrollTop / scrollableHeight));
}

/**
 * Resolves the active card index from a horizontal snap-scroll rail's scrollLeft and card stride.
 */
export function resolveCarouselIndexFromScroll(
  scrollLeft: number,
  cardStridePx: number,
  itemCount: number
): number {
  if (itemCount <= 1 || cardStridePx <= 0) return 0;
  const raw = Math.round(scrollLeft / cardStridePx);
  return Math.max(0, Math.min(itemCount - 1, raw));
}

