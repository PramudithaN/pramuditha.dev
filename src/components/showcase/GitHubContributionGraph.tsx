import { useEffect, useMemo, useState } from 'react';
import ReactingGridLoader from '../common/ReactingGridLoader';

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionApiResponse {
  total: Record<string, number>;
  contributions: ContributionDay[];
}

const CURRENT_YEAR = String(new Date().getFullYear());

const YEAR_OPTIONS = [
  { key: CURRENT_YEAR, label: CURRENT_YEAR },
  ...(['2025', '2024', '2023', '2022'] as const).map((y) => ({ key: y, label: y })),
  { key: 'last', label: 'Last Year' },
].filter((item, index, arr) => arr.findIndex((x) => x.key === item.key) === index);

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

export default function GitHubContributionGraph() {
  const [selectedYear, setSelectedYear] = useState<string>(CURRENT_YEAR);
  const [data, setData] = useState<ContributionApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);

    fetch(
      `https://github-contributions-api.jogruber.de/v4/PramudithaN?y=${selectedYear}`,
      { signal: controller.signal }
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ContributionApiResponse>;
      })
      .then((json) => {
        setData(json);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [selectedYear]);

  const { weeks, monthLabels, totalCount } = useMemo(() => {
    const days = data?.contributions ?? [];
    const totalKey = selectedYear === 'last' ? 'lastYear' : selectedYear;
    const total =
      data?.total?.[totalKey] ??
      days.reduce((sum, d) => sum + d.count, 0);

    if (days.length === 0) {
      return {
        weeks: [] as (ContributionDay | null)[][],
        monthLabels: [] as { col: number; label: string }[],
        totalCount: total,
      };
    }

    const firstDate = new Date(`${days[0].date}T00:00:00Z`);
    const leadingEmpty = firstDate.getUTCDay();
    const padded: (ContributionDay | null)[] = [
      ...Array.from({ length: leadingEmpty }, () => null),
      ...days,
    ];

    const cols: (ContributionDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      cols.push(slice);
    }

    const labels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    cols.forEach((col, colIdx) => {
      const firstValid = col.find((d): d is ContributionDay => d !== null);
      if (!firstValid) return;
      const month = new Date(`${firstValid.date}T00:00:00Z`).getUTCMonth();
      if (month !== lastMonth) {
        if (labels.length === 0 || colIdx - labels[labels.length - 1].col >= 3) {
          labels.push({ col: colIdx, label: MONTH_NAMES[month] });
        }
        lastMonth = month;
      }
    });

    return { weeks: cols, monthLabels: labels, totalCount: total };
  }, [data, selectedYear]);

  return (
    <section className="code-contrib" aria-label="GitHub Contribution Graph">
      <div className="code-contrib__head">
        <div>
          <span className="code-contrib__kicker">
            <span className="code-brand-mark__brace">{`{`}</span> GITHUB ACTIVITY{' '}
            <span className="code-brand-mark__brace">{`}`}</span>
          </span>
          <h2 className="code-contrib__title">
            {isLoading
              ? 'Loading GitHub contributions...'
              : `${totalCount.toLocaleString()} contributions ${
                  selectedYear === 'last' ? 'in the last year' : `in ${selectedYear}`
                }`}
          </h2>
        </div>

        <div className="code-contrib__years" role="tablist" aria-label="Contribution year">
          {YEAR_OPTIONS.map((opt) => {
            const isActive = opt.key === selectedYear;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`code-contrib__year-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => setSelectedYear(opt.key)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="code-contrib__card">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
            <ReactingGridLoader size="md" label="Syncing GitHub contributions" />
          </div>
        ) : (
          <div className="code-contrib__scroll">
            <div className="code-contrib__matrix-wrap">
              {/* Month Labels */}
              <div className="code-contrib__months" aria-hidden="true">
                {monthLabels.map((m) => (
                  <span
                    key={`${m.col}-${m.label}`}
                    style={{ gridColumnStart: m.col + 1 }}
                  >
                    {m.label}
                  </span>
                ))}
              </div>

              <div className="code-contrib__grid-row">
                {/* Weekday Labels */}
                <div className="code-contrib__weekdays" aria-hidden="true">
                  <span />
                  <span>Mon</span>
                  <span />
                  <span>Wed</span>
                  <span />
                  <span>Fri</span>
                  <span />
                </div>

                {/* 53-Week × 7-Day Grid */}
                <div className="code-contrib__weeks">
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="code-contrib__week">
                      {week.map((day, dIdx) =>
                        day ? (
                          <span
                            key={day.date}
                            className={`code-contrib__cell is-lvl-${day.level}`}
                            title={`${day.count} contributions on ${day.date}`}
                            onMouseEnter={() => setHoveredDay(day)}
                            onMouseLeave={() => setHoveredDay(null)}
                          />
                        ) : (
                          <span
                            key={`empty-${wIdx}-${dIdx}`}
                            className="code-contrib__cell is-empty"
                            aria-hidden="true"
                          />
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="code-contrib__foot">
          <span className="code-contrib__hover-info">
            {hoveredDay
              ? `${hoveredDay.date} · ${hoveredDay.count} contributions`
              : 'Synced live from github.com/PramudithaN'}
          </span>

          <div className="code-contrib__legend" aria-label="Contribution intensity legend">
            <span>Less</span>
            <span className="code-contrib__cell is-lvl-0" />
            <span className="code-contrib__cell is-lvl-1" />
            <span className="code-contrib__cell is-lvl-2" />
            <span className="code-contrib__cell is-lvl-3" />
            <span className="code-contrib__cell is-lvl-4" />
            <span>More</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
