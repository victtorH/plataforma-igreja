import { useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Bell,
  BellRing,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  HeartHandshake,
  MapPin,
  Music,
  Sparkles,
  Users,
} from 'lucide-react';
import { APPLE_SPRING, APPLE_SPRING_SNAPPY, resolveKeyboardIndex } from '../../lib/appleMotion';
import {
  addDays,
  buildChurchSchedule,
  formatDayHeader,
  formatMonthYear,
  getEventsForDate,
  getNextUpcomingEvent,
  getWeekDays,
  parseIsoDate,
  toIsoDate,
  type ChurchEvent,
  type EventCategory,
} from '../../lib/calendarEngine';
import type { SitePage } from '../../App';

interface AgendaTabProps {
  reminders: string[];
  onToggleReminder: (eventId: string) => void;
  onNavigate: (page: SitePage) => void;
}

function getCategoryIcon(category: EventCategory) {
  switch (category) {
    case 'Culto':
      return Music;
    case 'Oração':
      return Sparkles;
    case 'Ação Social':
      return HeartHandshake;
    case 'Jovens':
      return Users;
    default:
      return CalendarDays;
  }
}

export function AgendaTab({ reminders, onToggleReminder, onNavigate }: AgendaTabProps) {
  const today = useMemo(() => new Date(), []);
  const schedule = useMemo(() => buildChurchSchedule(today), [today]);

  const initialSelectedIso = useMemo(() => {
    const todayIso = toIsoDate(today);
    if (getEventsForDate(schedule, todayIso).length > 0) return todayIso;
    const nextSundayCulto = schedule.find(
      (event) => event.isoDate > todayIso && event.category === 'Culto'
    );
    if (nextSundayCulto) return nextSundayCulto.isoDate;
    const upcoming = getNextUpcomingEvent(schedule, todayIso);
    return upcoming ? upcoming.isoDate : todayIso;
  }, [schedule, today]);

  const [selectedIso, setSelectedIso] = useState<string>(initialSelectedIso);
  const [anchorDate, setAnchorDate] = useState<Date>(() => parseIsoDate(initialSelectedIso));
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const dayTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const weekDays = useMemo(
    () => getWeekDays(anchorDate, schedule, today),
    [anchorDate, schedule, today]
  );

  const dayEvents = useMemo(
    () => getEventsForDate(schedule, selectedIso),
    [schedule, selectedIso]
  );

  const nextUpcoming = useMemo(
    () => getNextUpcomingEvent(schedule, selectedIso),
    [schedule, selectedIso]
  );

  const handleShiftWeek = (deltaWeeks: number) => {
    const nextAnchor = addDays(anchorDate, deltaWeeks * 7);
    setAnchorDate(nextAnchor);
    setSelectedIso(toIsoDate(nextAnchor));
    setExpandedEventId(null);
  };

  const handleJumpToday = () => {
    setAnchorDate(today);
    setSelectedIso(toIsoDate(today));
    setExpandedEventId(null);
  };

  const handleJumpToEvent = (event: ChurchEvent) => {
    const target = parseIsoDate(event.isoDate);
    setAnchorDate(target);
    setSelectedIso(event.isoDate);
    setExpandedEventId(event.id);
  };

  const handleWeekKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const currentIdx = weekDays.findIndex((day) => day.isoDate === selectedIso);
    if (currentIdx === -1) return;
    const nextIdx = resolveKeyboardIndex(event.key, currentIdx, weekDays.length, false);
    if (nextIdx === null || nextIdx === currentIdx) return;
    event.preventDefault();
    setSelectedIso(weekDays[nextIdx].isoDate);
    setExpandedEventId(null);
    dayTabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="min-h-dvh bg-[#F8F5EE] text-[#132E47] pt-5 sm:pt-8 lg:pt-12 pb-12 lg:pb-20">
      <div className="max-w-5xl lg:max-w-[1240px] xl:max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14">
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="min-h-[44px] -ml-2 px-2 rounded-xl text-xs font-semibold text-[#465E75] hover:text-[#132E47] inline-flex items-center gap-1.5 apple-press whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Voltar ao início</span>
        </button>

        {/* Layout 2 colunas equilibrado no desktop, fluxo limpo no mobile */}
        <div className="mt-3 lg:mt-6 grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] xl:grid-cols-[420px_minmax(0,1fr)] gap-8 lg:gap-16 xl:gap-20 items-start">
          {/* Coluna do Calendário (inspirado em inspo_calendario.jpg) */}
          <div className="lg:sticky lg:top-12">
            <header className="flex items-start justify-between gap-3">
              <div>
                <h1 className="type-display-section text-[34px] sm:text-[42px] lg:text-[48px] font-semibold text-[#132E47]">
                  Calendário
                </h1>
                <p className="mt-1.5 text-[15px] lg:text-base text-[#465E75] leading-relaxed">
                  Cultos, encontros nos lares e momentos em família
                </p>
              </div>

              <button
                type="button"
                onClick={handleJumpToday}
                aria-label="Voltar para a data de hoje"
                className="min-w-[44px] min-h-[44px] rounded-full bg-[#FFFDF9] border border-[#132E47]/8 text-[#132E47] flex items-center justify-center hover:bg-[#EFECE4] apple-press shrink-0"
              >
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <div className="mt-7 flex items-center justify-between gap-2">
              <span className="text-base font-semibold text-[#132E47] tracking-tight">
                {formatMonthYear(parseIsoDate(selectedIso))}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleShiftWeek(-1)}
                  aria-label="Semana anterior"
                  className="min-w-[44px] min-h-[44px] rounded-full text-[#465E75] hover:bg-[#EFECE4] hover:text-[#132E47] flex items-center justify-center apple-press"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleShiftWeek(1)}
                  aria-label="Próxima semana"
                  className="min-w-[44px] min-h-[44px] rounded-full text-[#465E75] hover:bg-[#EFECE4] hover:text-[#132E47] flex items-center justify-center apple-press"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Faixa horizontal de 7 dias com indicador deslizante Apple (layoutId) */}
            <div
              role="tablist"
              aria-label="Selecionar dia da semana"
              onKeyDown={handleWeekKeyDown}
              className="mt-3 grid grid-cols-7 gap-1"
            >
              {weekDays.map((day, idx) => {
                const isSelected = day.isoDate === selectedIso;
                return (
                  <button
                    key={day.isoDate}
                    ref={(el) => {
                      dayTabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`${day.weekdayFull}, dia ${day.dayNumber}${
                      day.eventCount > 0 ? `, ${day.eventCount} encontro(s)` : ', sem encontros'
                    }`}
                    onClick={() => {
                      setSelectedIso(day.isoDate);
                      setExpandedEventId(null);
                    }}
                    className={`relative min-h-[68px] rounded-2xl flex flex-col items-center justify-center py-2 apple-press ${
                      isSelected ? 'text-[#F8F5EE]' : 'text-[#132E47] hover:bg-[#EFECE4]/70'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="calendar-active-day"
                        transition={APPLE_SPRING_SNAPPY}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-2xl bg-[#132E47] shadow-sm"
                      />
                    )}

                    <span
                      className={`relative z-10 text-[11px] font-medium ${
                        isSelected ? 'text-[#F8F5EE]/75' : 'text-[#465E75]'
                      }`}
                    >
                      {day.weekdayShort}
                    </span>
                    <span className="relative z-10 mt-1 text-sm font-semibold tabular-nums">
                      {day.dayNumber}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`relative z-10 mt-1.5 h-1 rounded-full transition-all ${
                        day.eventCount > 0
                          ? isSelected
                            ? 'w-3 bg-[#9AD0F0]'
                            : 'w-2 bg-[#3B86B8]'
                          : 'w-1 bg-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block mt-10 pt-6 border-t border-[#132E47]/10">
              <p className="text-xs font-semibold text-[#132E47]">Primeira vez conosco?</p>
              <p className="mt-1.5 text-sm leading-[1.65] text-[#465E75]">
                Todos os nossos cultos e encontros são abertos — você não precisa se inscrever para visitar. Venha como está.
              </p>
            </div>
          </div>

          {/* Linha do Tempo Horária */}
          <div>
            <div className="pb-4 border-b border-[#132E47]/10 flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#132E47]">{formatDayHeader(selectedIso)}</p>
              <p className="text-xs font-medium text-[#465E75] type-meta">
                {dayEvents.length === 0
                  ? 'Dia livre'
                  : dayEvents.length === 1
                    ? '1 encontro'
                    : `${dayEvents.length} encontros`}
              </p>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedIso}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={APPLE_SPRING_SNAPPY}
              >
                {dayEvents.length > 0 ? (
                  <div className="mt-6 space-y-4">
                    {dayEvents.map((event) => {
                      const Icon = getCategoryIcon(event.category);
                      const isExpanded =
                        expandedEventId === event.id ||
                        (expandedEventId === null && Boolean(event.featured));
                      const hasReminder = reminders.includes(event.id);

                      return (
                        <div
                          key={event.id}
                          className="grid grid-cols-[54px_1fr] gap-3 items-start"
                        >
                          <div className="pt-4 text-xs sm:text-sm font-medium text-[#465E75] tabular-nums">
                            {event.startTime}
                          </div>

                          <div
                            className={`rounded-[22px] transition-colors duration-200 ${
                              isExpanded
                                ? 'bg-[#EFECE4]/85'
                                : 'bg-[#FFFDF9] border border-[#132E47]/6 apple-desktop-lift'
                            }`}
                          >
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpandedEventId((prev) =>
                                  prev === event.id ||
                                  (prev === null && Boolean(event.featured))
                                    ? '__none__'
                                    : event.id
                                )
                              }
                              className="w-full min-h-[72px] p-4 text-left flex items-center gap-3.5 rounded-[22px] apple-press"
                            >
                              <span
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                  isExpanded
                                    ? 'bg-[#132E47] text-[#F8F5EE]'
                                    : 'bg-[#F8F5EE] text-[#3B86B8]'
                                }`}
                                aria-hidden="true"
                              >
                                <Icon className="w-4 h-4" />
                              </span>

                              <div className="min-w-0 flex-1">
                                <p className="text-sm sm:text-base font-semibold text-[#132E47] leading-snug">
                                  {event.title}
                                </p>
                                <p className="mt-0.5 text-xs text-[#465E75] type-meta">
                                  {event.category} · {event.duration}
                                </p>
                              </div>

                              <ChevronDown
                                className={`w-4 h-4 text-[#465E75] shrink-0 transition-transform duration-300 ${
                                  isExpanded ? 'rotate-180 text-[#132E47]' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>

                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={APPLE_SPRING}
                                  className="overflow-hidden"
                                >
                                  <div className="px-4 pb-4 pt-0.5">
                                    <div className="rounded-[16px] bg-[#FFFDF9] p-4 sm:p-5">
                                      <p className="text-sm leading-[1.65] text-[#465E75]">
                                        {event.summary}
                                      </p>
                                      <div className="mt-3.5 flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-5 text-xs text-[#132E47]">
                                        <span className="flex items-center gap-1.5 tabular-nums">
                                          <Clock
                                            className="w-3.5 h-3.5 text-[#3B86B8]"
                                            aria-hidden="true"
                                          />
                                          <span>
                                            Início às {event.startTime} ({event.duration})
                                          </span>
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                          <MapPin
                                            className="w-3.5 h-3.5 text-[#3B86B8]"
                                            aria-hidden="true"
                                          />
                                          <span>
                                            {event.location} · {event.host}
                                          </span>
                                        </span>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => onToggleReminder(event.id)}
                                        aria-pressed={hasReminder}
                                        className={`mt-4 w-full sm:w-auto min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold inline-flex items-center justify-center gap-2 apple-press whitespace-nowrap ${
                                          hasReminder
                                            ? 'apple-cta-sanctuary'
                                            : 'bg-[#132E47] text-[#F8F5EE] hover:bg-[#1C3F60]'
                                        }`}
                                      >
                                        {hasReminder ? (
                                          <>
                                            <BellRing
                                              className="w-3.5 h-3.5 shrink-0"
                                              aria-hidden="true"
                                            />
                                            <span>Lembrete ativado</span>
                                          </>
                                        ) : (
                                          <>
                                            <Bell
                                              className="w-3.5 h-3.5 shrink-0"
                                              aria-hidden="true"
                                            />
                                            <span>Me lembrar deste encontro</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-8 rounded-[26px] bg-[#FFFDF9] p-8 sm:p-10 text-center">
                    <p className="font-display text-xl font-semibold text-[#132E47]">
                      Dia tranquilo na agenda
                    </p>
                    <p className="mt-2 text-sm leading-[1.68] text-[#465E75] max-w-md mx-auto">
                      Não temos cultos presenciais agendados neste dia, mas nossa comunidade segue em oração e cuidado nos lares.
                    </p>
                    {nextUpcoming && (
                      <button
                        type="button"
                        onClick={() => handleJumpToEvent(nextUpcoming)}
                        className="mt-5 min-h-[46px] px-6 py-2.5 rounded-full apple-cta-sanctuary text-xs font-semibold apple-press whitespace-nowrap"
                      >
                        Ir para o próximo encontro ({nextUpcoming.startTime})
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
