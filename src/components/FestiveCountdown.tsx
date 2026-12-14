import { useEffect, useState } from 'react';

type HolidayTarget = 'christmas' | 'new-year';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isToday: boolean;
  targetYear: number;
}

function getTargetCountdown(target: HolidayTarget, now: Date): CountdownParts {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed: 0 = Jan, 11 = Dec
  const day = now.getDate();

  if (target === 'christmas') {
    if (month === 11 && day === 25) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isToday: true, targetYear: year };
    }
    const targetYear = month === 11 && day > 25 ? year + 1 : year;
    const targetDate = new Date(targetYear, 11, 25, 0, 0, 0, 0);
    return splitMs(targetDate.getTime() - now.getTime(), targetYear);
  }

  // New Year
  if (month === 0 && day === 1) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isToday: true, targetYear: year };
  }
  const targetYear = year + 1;
  const targetDate = new Date(targetYear, 0, 1, 0, 0, 0, 0);
  return splitMs(targetDate.getTime() - now.getTime(), targetYear);
}

function splitMs(diffMs: number, targetYear: number): CountdownParts {
  const clamped = Math.max(0, diffMs);
  const totalSeconds = Math.floor(clamped / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isToday: false, targetYear };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

interface FestiveCountdownProps {
  onHolidayCelebrationClick?: () => void;
}

export function FestiveCountdown({ onHolidayCelebrationClick }: FestiveCountdownProps) {
  const [selected, setSelected] = useState<HolidayTarget>('christmas');
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const current = getTargetCountdown(selected, now);
  const isChristmas = selected === 'christmas';
  const newYearTargetYear =
    now.getMonth() === 0 && now.getDate() === 1
      ? now.getFullYear()
      : now.getFullYear() + 1;

  const units = [
    { value: pad2(current.days), label: 'd' },
    { value: pad2(current.hours), label: 'h' },
    { value: pad2(current.minutes), label: 'm' },
    { value: pad2(current.seconds), label: 's' },
  ];

  return (
    <aside
      aria-label="Contagem regressiva de Natal e Ano Novo"
      className="fixed top-[68px] left-1/2 -translate-x-1/2 z-20 max-w-[94vw]"
    >
      <div
        className={`relative overflow-hidden flex items-center gap-2.5 sm:gap-4 px-3 sm:px-4 py-1.5 rounded-xl bg-[#0b1721]/94 border shadow-lg transition-colors duration-200 ${
          isChristmas ? 'border-[#d8b36a]/35' : 'border-[#8ad8ff]/35'
        }`}
      >
        {/* Subtle animated festive light sheen along top edge (compositor transform only) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 h-[2px] w-1/2 festive-sheen-bar ${
            isChristmas
              ? 'bg-gradient-to-r from-transparent via-[#e2b959] to-transparent'
              : 'bg-gradient-to-r from-transparent via-[#8ad8ff] to-transparent'
          }`}
        />

        {/* Thematic animated ornament icon (click to launch celebratory sparkle/snow) */}
        <button
          type="button"
          onClick={onHolidayCelebrationClick}
          title={
            isChristmas
              ? 'Contagem para o Natal — clique para celebrar'
              : `Contagem para ${newYearTargetYear} — clique para celebrar`
          }
          className="shrink-0 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/8 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#e2b959]"
        >
          {isChristmas ? (
            <svg
              viewBox="0 0 28 28"
              className="w-6 h-6 festive-sway origin-top"
              fill="none"
              aria-hidden="true"
            >
              {/* Hanging thread & brass cap */}
              <line x1="14" y1="1.5" x2="14" y2="6" stroke="#d8b36a" strokeWidth="1.4" />
              <rect x="11.5" y="5.5" width="5" height="2.6" rx="1" fill="#e2b959" />
              {/* Crimson glass bauble */}
              <circle cx="14" cy="16.5" r="8.5" fill="#b9313d" stroke="#e2b959" strokeWidth="1.2" />
              {/* Golden star emblem inside bauble */}
              <path
                d="M14 11.4L15.3 14.4L18.5 14.7L16.1 16.8L16.8 20L14 18.3L11.2 20L11.9 16.8L9.5 14.7L12.7 14.4L14 11.4Z"
                fill="#f5d588"
              />
              {/* Specular highlight */}
              <path
                d="M9.6 13.5C10.3 11.8 11.7 10.6 13.4 10.2"
                stroke="#ffffff"
                strokeOpacity="0.55"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 28 28"
              className="w-6 h-6 festive-twinkle"
              fill="none"
              aria-hidden="true"
            >
              {/* Champagne starburst for New Year */}
              <path
                d="M14 2.5L16.1 10.6L24.2 12.7L16.1 14.8L14 22.9L11.9 14.8L3.8 12.7L11.9 10.6L14 2.5Z"
                fill="#f5d588"
                stroke="#8ad8ff"
                strokeWidth="1"
                strokeLinejoin="round"
              />
              <circle cx="21.5" cy="6.5" r="1.4" fill="#8ad8ff" />
              <circle cx="6.5" cy="20.5" r="1.2" fill="#f5d588" />
              <circle cx="22" cy="21" r="1" fill="#e6f4ff" />
            </svg>
          )}
        </button>

        {/* Interactive Holiday Switcher */}
        <div
          role="tablist"
          aria-label="Escolher data festiva"
          className="flex items-center gap-0.5 bg-white/6 p-0.5 rounded-lg shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isChristmas}
            onClick={() => setSelected('christmas')}
            className={`px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isChristmas
                ? 'bg-[#b9313d] text-[#f6f2ea] font-semibold'
                : 'text-[#a3b3c2] hover:text-[#f6f2ea]'
            }`}
          >
            Natal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isChristmas}
            onClick={() => setSelected('new-year')}
            className={`px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              !isChristmas
                ? 'bg-[#1a4b6e] text-[#f6f2ea] font-semibold'
                : 'text-[#a3b3c2] hover:text-[#f6f2ea]'
            }`}
          >
            Ano Novo {newYearTargetYear}
          </button>
        </div>

        {/* Live Tabular Countdown Digits with Per-Tick Animation */}
        <div
          aria-live="off"
          className="flex items-center gap-1.5 sm:gap-2 pl-1 border-l border-white/10 shrink-0"
        >
          {current.isToday ? (
            <span className="font-display text-xs sm:text-sm font-semibold text-[#f5d588] whitespace-nowrap px-1">
              {isChristmas ? 'Feliz Natal!' : `Feliz ${current.targetYear}!`}
            </span>
          ) : (
            <div className="flex items-baseline gap-1 sm:gap-1.5 font-mono-tabular">
              {units.map((unit, idx) => (
                <div key={unit.label} className="flex items-baseline gap-0.5">
                  <span
                    key={`${selected}-${unit.label}-${unit.value}`}
                    className={`inline-block text-xs sm:text-sm font-semibold tracking-tight countdown-tick ${
                      idx === 3
                        ? isChristmas
                          ? 'text-[#f5d588]'
                          : 'text-[#8ad8ff]'
                        : 'text-[#f6f2ea]'
                    }`}
                  >
                    {unit.value}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#8ea0b2]">
                    {unit.label}
                  </span>
                  {idx < units.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="text-[11px] text-white/25 pl-0.5 select-none"
                    >
                      :
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
