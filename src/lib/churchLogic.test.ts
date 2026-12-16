import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateContrastRatio, getWcagRating } from './designTokens';
import {
  getDailyVerse,
  formatVerseForShare,
  BIBLE_VERSES,
  msUntilNextMidnight,
  getLocalDateKey,
} from './dailyVerse';
import {
  buildChurchSchedule,
  getWeekDays,
  getEventsForDate,
  getNextUpcomingEvent,
  toIsoDate,
  addDays,
} from './calendarEngine';
import {
  getDeckCardVisualState,
  getDeckSlot,
  projectMomentum,
  resolveDeckDragTilt,
  resolveKeyboardIndex,
  resolveSwipeSlide,
  rubberband,
  shouldDismissSheet,
} from './appleMotion';
import {
  buildSiteHash,
  clampReadingProgress,
  formatBlogHeaderDate,
  formatBlogSharePayload,
  getRelatedArticles,
  isTapGesture,
  parseSiteRoute,
  resolveCarouselIndexFromScroll,
} from './blogEngine';

test('paleta Santuário da Fé atinge contraste WCAG AA para leitura principal', () => {
  const deepOnSand = calculateContrastRatio('#132E47', '#F8F5EE');
  assert.ok(deepOnSand >= 12, `Esperado contraste AAA (>=12), obtido ${deepOnSand}`);
  assert.equal(getWcagRating(deepOnSand), 'AAA');

  const mutedOnSand = calculateContrastRatio('#465E75', '#F8F5EE');
  assert.ok(mutedOnSand >= 4.5, `Esperado contraste AA (>=4.5), obtido ${mutedOnSand}`);
  assert.equal(getWcagRating(mutedOnSand), 'AA');

  const whiteOnSanctuary = calculateContrastRatio('#FFFDF9', '#3B86B8');
  assert.ok(whiteOnSanctuary >= 3.8, `Contraste para botão primário obtido: ${whiteOnSanctuary}`);
});

test('Palavra do Dia é única por data, percorre todos os versículos sem repetir antes do ciclo e calcula meia-noite', () => {
  const refDate = new Date(2026, 11, 14, 23, 59, 0); // 14 dez 2026 23:59
  const todayA = getDailyVerse(refDate);
  const todayB = getDailyVerse(new Date(2026, 11, 14, 8, 30, 0));
  const tomorrow = getDailyVerse(new Date(2026, 11, 15, 0, 1, 0));

  assert.equal(todayA.verse.id, todayB.verse.id);
  assert.notEqual(todayA.verse.id, tomorrow.verse.id);
  assert.equal(getLocalDateKey(refDate), '2026-12-14');
  assert.equal(msUntilNextMidnight(refDate), 61_000);

  // Verifica que todos os versículos do acervo aparecem em dias consecutivos antes de repetir
  const seen = new Set<string>();
  for (let i = 0; i < BIBLE_VERSES.length; i += 1) {
    const day = new Date(2026, 11, 14 + i);
    seen.add(getDailyVerse(day).verse.id);
  }
  assert.equal(seen.size, BIBLE_VERSES.length);
  assert.ok(formatVerseForShare(todayA.verse).includes(todayA.verse.reference));
});

test('motor de calendário gera 7 dias de segunda a domingo e filtra cultos corretamente', () => {
  const refDate = new Date(2026, 11, 14); // Segunda-feira, 14 dez 2026
  const schedule = buildChurchSchedule(refDate);
  const week = getWeekDays(refDate, schedule, refDate);

  assert.equal(week.length, 7);
  assert.equal(week[0].weekdayShort, 'Seg');
  assert.equal(week[6].weekdayShort, 'Dom');
  assert.equal(week[0].isToday, true);

  // Domingo deve conter os cultos da manhã e da noite ordenados por horário
  const sundayEvents = getEventsForDate(schedule, week[6].isoDate);
  assert.ok(sundayEvents.length >= 2);
  assert.ok(sundayEvents[0].startTime <= sundayEvents[1].startTime);

  // Segunda-feira não tem culto fixo -> próximo evento deve ser encontrado (terça-feira)
  const mondayIso = toIsoDate(refDate);
  const mondayEvents = getEventsForDate(schedule, mondayIso);
  assert.equal(mondayEvents.length, 0);

  const nextEvent = getNextUpcomingEvent(schedule, mondayIso);
  assert.ok(nextEvent !== null);
  assert.equal(nextEvent.isoDate, toIsoDate(addDays(refDate, 1)));
});

test('física Apple Design projeta momento de swipe, aplica rubberband e decide fechamento do painel', () => {
  // Um flick rápido para a esquerda (-900 px/s) mesmo com deslocamento curto (-20px) avança slide
  assert.ok(projectMomentum(-900) < -100);
  assert.equal(resolveSwipeSlide(0, 3, -20, -900), 1);
  // Flick para a direita volta ao último slide com wrap-around
  assert.equal(resolveSwipeSlide(0, 3, 25, 900), 2);
  // Movimento tímido sem velocidade permanece no slide atual
  assert.equal(resolveSwipeSlide(1, 3, -15, -40), 1);
  // Rubberband resiste progressivamente: resultado menor que overshoot bruto
  const resisted = rubberband(120, 400);
  assert.ok(resisted > 0 && resisted < 120);

  // Painel deslizante: flick rápido para baixo fecha mesmo com arraste curto
  assert.equal(shouldDismissSheet(30, 1000), true);
  // Arraste longo e lento para baixo também fecha
  assert.equal(shouldDismissSheet(130, 20), true);
  // Toque curto ou arraste para cima mantém aberto
  assert.equal(shouldDismissSheet(40, 80), false);
  assert.equal(shouldDismissSheet(-30, -200), false);
});

test('navegação por teclado desktop resolve setas, Home e End com e sem wrap-around', () => {
  assert.equal(resolveKeyboardIndex('ArrowRight', 0, 6), 1);
  assert.equal(resolveKeyboardIndex('ArrowLeft', 0, 6), 5);
  assert.equal(resolveKeyboardIndex('ArrowRight', 5, 6), 0);
  assert.equal(resolveKeyboardIndex('Home', 4, 6), 0);
  assert.equal(resolveKeyboardIndex('End', 1, 6), 5);
  assert.equal(resolveKeyboardIndex('ArrowLeft', 0, 7, false), 0);
  assert.equal(resolveKeyboardIndex('ArrowRight', 6, 7, false), 6);
  assert.equal(resolveKeyboardIndex('Enter', 2, 6), null);
});

test('pilha editorial Apple Today calcula profundidade circular, escala e inclinação direcional', () => {
  // Com o cartão 0 ativo em um baralho de 3 cartas: 0=frente, 1=meio, 2=fundo
  assert.equal(getDeckSlot(0, 0, 3), 0);
  assert.equal(getDeckSlot(1, 0, 3), 1);
  assert.equal(getDeckSlot(2, 0, 3), 2);

  // Ao avançar para o cartão 1: 1=frente, 2=meio, 0=fundo (loop contínuo)
  assert.equal(getDeckSlot(1, 1, 3), 0);
  assert.equal(getDeckSlot(2, 1, 3), 1);
  assert.equal(getDeckSlot(0, 1, 3), 2);

  // Profundidade progressiva: frente maior e acima das camadas traseiras
  const front = getDeckCardVisualState(0);
  const middle = getDeckCardVisualState(1);
  const back = getDeckCardVisualState(2);
  assert.ok(front.scale > middle.scale && middle.scale > back.scale);
  assert.ok(front.zIndex > middle.zIndex && middle.zIndex > back.zIndex);
  assert.ok(middle.y < front.y && back.y < middle.y);

  // Inclinação direcional acompanha o gesto com limite suave
  assert.equal(resolveDeckDragTilt(0), 0);
  assert.ok(resolveDeckDragTilt(100) > 0 && resolveDeckDragTilt(100) <= 5);
  assert.equal(resolveDeckDragTilt(500), 5);
  assert.equal(resolveDeckDragTilt(-500), -5);
});

test('roteamento do blog, histerese de toque, artigos relacionados e compartilhamento funcionam com precisão', () => {
  assert.deepEqual(parseSiteRoute('#blog'), { page: 'blog', postId: null });
  assert.deepEqual(parseSiteRoute('#blog/graca-transforma-lares'), {
    page: 'blog-post',
    postId: 'graca-transforma-lares',
  });
  assert.deepEqual(parseSiteRoute('#blog/'), { page: 'blog', postId: null });
  assert.deepEqual(parseSiteRoute('#calendario'), { page: 'calendario', postId: null });
  assert.deepEqual(parseSiteRoute('#inicio'), { page: 'inicio', postId: null });

  assert.equal(buildSiteHash('blog'), '#blog');
  assert.equal(buildSiteHash('blog-post', 'permanecendo-inabalavel'), '#blog/permanecendo-inabalavel');

  // Histerese Apple §10: toque curto (<10px) abre detalhe; arraste (>=10px) não abre
  assert.equal(isTapGesture(3, 4), true);
  assert.equal(isTapGesture(12, 0), false);
  assert.equal(isTapGesture(-18, 2), false);

  // Relacionados excluem o artigo atual e percorrem circularmente
  const sample = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  assert.deepEqual(
    getRelatedArticles(sample, 'c', 2).map((x) => x.id),
    ['d', 'a']
  );

  // Compartilhamento e data editorial
  const payload = formatBlogSharePayload(
    { id: 'graca-transforma-lares', title: 'A Graça', excerpt: 'Resumo breve' },
    'https://igreja.local/#inicio'
  );
  assert.equal(payload.url, 'https://igreja.local/#blog/graca-transforma-lares');
  assert.ok(payload.clipboardText.includes('A Graça'));
  assert.equal(formatBlogHeaderDate(new Date(2026, 11, 15)), 'Terça, 15 de dezembro');

  // Progresso de leitura e índice ativo do carrossel horizontal mobile
  assert.equal(clampReadingProgress(-10, 1000), 0);
  assert.equal(clampReadingProgress(500, 1000), 0.5);
  assert.equal(clampReadingProgress(1400, 1000), 1);
  assert.equal(clampReadingProgress(200, 0), 0);

  assert.equal(resolveCarouselIndexFromScroll(0, 320, 2), 0);
  assert.equal(resolveCarouselIndexFromScroll(240, 320, 2), 1);
  assert.equal(resolveCarouselIndexFromScroll(900, 320, 2), 1);
});

