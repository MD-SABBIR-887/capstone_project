import { taka } from '../../utils/format';

const DAY_MS = 86400000;
const iso = (d) => d.toISOString().slice(0, 10);

/** Round the top of the scale up to a tidy number (1, 2 or 5 × 10ⁿ). */
function niceMax(value) {
  if (value <= 0) return 1000;
  const p = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map((m) => m * p).find((n) => n >= value);
}

/**
 * Daily sales bars (one series, so no legend; today in marigold). `days` = how many days to show;
 * days without sales are filled in as 0 so the time axis stays even.
 */
export default function SalesChart({ salesByDay, days }) {
  const byDate = Object.fromEntries(salesByDay.map((d) => [d.date, d]));
  const count = days || Math.min(Math.max(salesByDay.length, 7), 90);
  const today = new Date();
  const series = Array.from({ length: count }, (_, i) => {
    const d = new Date(today.getTime() - (count - 1 - i) * DAY_MS);
    const key = iso(d);
    return { key, date: d, total: Number(byDate[key]?.total || 0), orders: byDate[key]?.orders || 0 };
  });
  const max = niceMax(Math.max(...series.map((s) => s.total)));
  const best = series.reduce((a, b) => (b.total > a.total ? b : a), series[0]);
  const ticks = [max, max / 2, 0];
  const labelEvery = Math.ceil(count / 5);
  const fmtDay = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  return (
    <figure className="sales-chart">
      <div className="sales-chart__plot">
        <div className="sales-chart__axis" aria-hidden="true">{ticks.map((t) => <span key={t}>{taka(t)}</span>)}</div>
        <div className="sales-chart__area">
          <div className="sales-chart__bars" role="img"
            aria-label={`Daily sales for the last ${count} days. Highest: ${taka(best.total)} on ${fmtDay(best.date)}.`}>
            {series.map((s, i) => (
              <span key={s.key} className={`sales-chart__bar${i === count - 1 ? ' sales-chart__bar--today' : ''}`}
                style={{ height: `${(s.total / max) * 100}%` }}
                title={`${fmtDay(s.date)}: ${taka(s.total)} · ${s.orders} ${s.orders === 1 ? 'order' : 'orders'}`} />
            ))}
          </div>
          <div className="sales-chart__labels" aria-hidden="true">
            {series.map((s, i) => <span key={s.key}>{i % labelEvery === 0 || i === count - 1 ? fmtDay(s.date) : ''}</span>)}
          </div>
        </div>
      </div>
      <figcaption className="muted">
        {best.total > 0 ? `Best day: ${taka(best.total)} on ${fmtDay(best.date)}. Today in marigold.` : 'No sales in this period yet.'}
      </figcaption>
    </figure>
  );
}
