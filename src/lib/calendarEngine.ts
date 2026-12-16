export type EventCategory = 'Culto' | 'Oração' | 'Comunidade' | 'Jovens' | 'Ação Social';

export interface ChurchEvent {
  id: string;
  title: string;
  category: EventCategory;
  isoDate: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  duration: string;
  location: string;
  summary: string;
  host: string;
  featured?: boolean;
}

export interface CalendarDay {
  isoDate: string;
  dayNumber: number;
  weekdayShort: string;
  weekdayFull: string;
  monthIndex: number;
  year: number;
  isToday: boolean;
  eventCount: number;
}

const WEEKDAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAYS_FULL = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];
const MONTHS_FULL = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/**
 * Returns the Monday starting the week that contains `anchorDate` (like the reference inspo: Mon..Sun).
 */
export function getStartOfWeekMonday(anchorDate: Date): Date {
  const day = anchorDate.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  return addDays(anchorDate, diffToMonday);
}

export function getWeekDays(
  anchorDate: Date,
  events: ChurchEvent[],
  todayDate: Date = new Date()
): CalendarDay[] {
  const monday = getStartOfWeekMonday(anchorDate);
  const todayIso = toIsoDate(todayDate);

  return Array.from({ length: 7 }, (_, offset) => {
    const current = addDays(monday, offset);
    const isoDate = toIsoDate(current);
    const eventCount = events.filter((e) => e.isoDate === isoDate).length;
    return {
      isoDate,
      dayNumber: current.getDate(),
      weekdayShort: WEEKDAYS_SHORT[current.getDay()],
      weekdayFull: WEEKDAYS_FULL[current.getDay()],
      monthIndex: current.getMonth(),
      year: current.getFullYear(),
      isToday: isoDate === todayIso,
      eventCount,
    };
  });
}

export function formatMonthYear(date: Date): string {
  return `${MONTHS_FULL[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDayHeader(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  return `${WEEKDAYS_FULL[date.getDay()]}, ${date.getDate()} de ${MONTHS_FULL[date.getMonth()].toLowerCase()}`;
}

export function getEventsForDate(events: ChurchEvent[], isoDate: string): ChurchEvent[] {
  return events
    .filter((event) => event.isoDate === isoDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function getNextUpcomingEvent(
  events: ChurchEvent[],
  fromIsoDate: string
): ChurchEvent | null {
  const upcoming = events
    .filter((event) => event.isoDate > fromIsoDate)
    .sort((a, b) =>
      a.isoDate === b.isoDate
        ? a.startTime.localeCompare(b.startTime)
        : a.isoDate.localeCompare(b.isoDate)
    );
  return upcoming[0] ?? null;
}

/**
 * Generates an authentic rolling 5-week schedule centered around `referenceDate`
 * so the calendar is always navigable across weeks and months with rich church services.
 */
export function buildChurchSchedule(referenceDate: Date = new Date()): ChurchEvent[] {
  const baseMonday = getStartOfWeekMonday(referenceDate);
  const events: ChurchEvent[] = [];

  for (let weekOffset = -1; weekOffset <= 3; weekOffset++) {
    const weekStart = addDays(baseMonday, weekOffset * 7);
    const isoAt = (dayOffsetFromMonday: number) => toIsoDate(addDays(weekStart, dayOffsetFromMonday));

    // Tuesday (offset 1): Oração da Manhã & Noite de Oração
    events.push({
      id: `evt-tue-prayer-${weekOffset}`,
      title: 'Encontro de Oração & Escuta',
      category: 'Oração',
      isoDate: isoAt(1),
      startTime: '19:30',
      duration: '1h',
      location: 'Capela da Paz',
      summary: 'Um tempo sereno para orar juntos, agradecer e entregar a semana nas mãos de Deus.',
      host: 'Equipe de Intercessão',
    });

    // Wednesday (offset 2): Palavra & Café em Família
    events.push({
      id: `evt-wed-word-${weekOffset}`,
      title: 'Palavra & Café em Família',
      category: 'Comunidade',
      isoDate: isoAt(2),
      startTime: '20:00',
      duration: '1h 15min',
      location: 'Salão de Convivência',
      summary: 'Conversa aberta sobre a Bíblia ao redor da mesa, com espaço para dúvidas e comunhão sem formalidades.',
      host: 'Pr. Lucas & Marina',
      featured: true,
    });

    // Thursday (offset 3): Pequenos Grupos nos Lares
    events.push({
      id: `evt-thu-homes-${weekOffset}`,
      title: 'Casa Aberta nos Bairros',
      category: 'Comunidade',
      isoDate: isoAt(3),
      startTime: '19:30',
      duration: '1h 30min',
      location: 'Casas da Comunidade',
      summary: 'Encontros acolhedores nas casas para partilhar a vida, jantar juntos e cuidar uns dos outros.',
      host: 'Anfitriões da Comunidade',
    });

    // Friday (offset 4): Conexão Jovens
    events.push({
      id: `evt-fri-youth-${weekOffset}`,
      title: 'Conexão Jovens & Música',
      category: 'Jovens',
      isoDate: isoAt(4),
      startTime: '19:30',
      duration: '2h',
      location: 'Espaço Varanda',
      summary: 'Louvor acústico, amizades verdadeiras e conversas francas sobre fé na vida real.',
      host: 'Ministério Jovens',
    });

    // Saturday (offset 5): Amor em Ação
    events.push({
      id: `evt-sat-love-${weekOffset}`,
      title: 'Mutirão Amor em Ação',
      category: 'Ação Social',
      isoDate: isoAt(5),
      startTime: '08:30',
      duration: '3h',
      location: 'Pátio Central',
      summary: 'Montagem e entrega das cestas de alimentos frescos e café da manhã comunitário com vizinhos.',
      host: 'Voluntários Amor em Ação',
      featured: true,
    });

    if (weekOffset === 0 || weekOffset === 2) {
      events.push({
        id: `evt-sat-couples-${weekOffset}`,
        title: 'Tarde de Casais & Famílias',
        category: 'Comunidade',
        isoDate: isoAt(5),
        startTime: '16:00',
        duration: '2h',
        location: 'Jardim das Oliveiras',
        summary: 'Café da tarde com diálogo saudável sobre casamento, filhos e rotina com leveza.',
        host: 'Ministério Família',
      });
    }

    // Sunday (offset 6): Dois cultos de celebração
    events.push({
      id: `evt-sun-morning-${weekOffset}`,
      title: 'Culto da Manhã em Família',
      category: 'Culto',
      isoDate: isoAt(6),
      startTime: '09:00',
      duration: '1h 30min',
      location: 'Salão Principal',
      summary: 'Adoração serena, Palavra aplicada à vida e Casa de Crianças funcionando com muito carinho.',
      host: 'Toda a Igreja',
      featured: true,
    });

    events.push({
      id: `evt-sun-coffee-${weekOffset}`,
      title: 'Café de Boas-Vindas',
      category: 'Comunidade',
      isoDate: isoAt(6),
      startTime: '10:45',
      duration: '45min',
      location: 'Pátio Aberto',
      summary: 'Momento livre logo após o culto para conhecer pessoas novas, tomar um café e se sentir em casa.',
      host: 'Equipe de Acolhimento',
    });

    events.push({
      id: `evt-sun-evening-${weekOffset}`,
      title: 'Culto de Celebração & Louvor',
      category: 'Culto',
      isoDate: isoAt(6),
      startTime: '18:30',
      duration: '1h 30min',
      location: 'Salão Principal',
      summary: 'Encerramento da semana em adoração ao Senhor, comunhão e renovo para os próximos dias.',
      host: 'Toda a Igreja',
    });
  }

  return events;
}
