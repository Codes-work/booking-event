import { useEffect, useMemo, useState } from 'react';
import { api, formatDate, formatPrice, type EventItem } from './api';

type Props = { notify: (message: string, kind?: 'ok' | 'error') => void };

export default function EventsPage({ notify }: Props) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters are applied in the browser, because a search endpoint is not built yet.
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [selected, setSelected] = useState<EventItem | null>(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await api.listEvents();
      setEvents(data.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(() => Array.from(new Set(events.map((e) => e.category))).sort(), [events]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((e) => {
      if (q && !`${e.name} ${e.venue} ${e.code}`.toLowerCase().includes(q)) return false;
      if (category && e.category !== category) return false;
      if (maxPrice !== '' && e.price > Number(maxPrice)) return false;
      if (from && new Date(e.date_time) < new Date(from)) return false;
      if (to && new Date(e.date_time) > new Date(`${to}T23:59:59`)) return false;
      return true;
    });
  }, [events, query, category, maxPrice, from, to]);

  const field =
    'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200';

  return (
    <section>
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Upcoming events</h2>
        <p className="text-sm text-slate-500">Find something to attend and book your tickets.</p>
      </div>

      <div className="mb-6 grid gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-5">
        <input
          className={`${field} lg:col-span-2`}
          placeholder="Search name, venue or code"
          aria-label="Search events"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className={field} aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          className={field}
          type="number"
          min="0"
          placeholder="Max price (₹)"
          aria-label="Maximum price"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />
        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
          <input className={`${field} w-full`} type="date" aria-label="From date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <span className="text-slate-400">–</span>
          <input className={`${field} w-full`} type="date" aria-label="To date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      {loading && <p className="text-slate-500">Loading events…</p>}
      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-rose-700">
          {error}
        </p>
      )}
      {!loading && !error && visible.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No upcoming events match your filters.
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((e) => {
          const soldOut = e.seats_available <= 0;
          const started = new Date(e.date_time).getTime() <= Date.now();
          const disabled = soldOut || started;
          return (
            <article key={e.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-lg">
              <div className="bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-4 text-white">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium">{e.category}</span>
                <h3 className="mt-2 text-lg font-semibold leading-snug">{e.name}</h3>
              </div>
              <div className="flex flex-1 flex-col gap-2 px-5 py-4 text-sm">
                <p>📍 {e.venue}</p>
                <p>🗓 {formatDate(e.date_time)}</p>
                <p className="text-xs text-slate-400">Code: {e.code}</p>
                <div className="mt-auto flex items-end justify-between pt-3">
                  <div>
                    <p className="text-xl font-bold text-indigo-700">{formatPrice(e.price)}</p>
                    <p className={`text-xs ${soldOut ? 'text-rose-600' : e.seats_available < 10 ? 'text-amber-600' : 'text-slate-500'}`}>
                      {soldOut ? 'Sold out' : `${e.seats_available} seats left`}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelected(e)}
                    disabled={disabled}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {soldOut ? 'Sold out' : started ? 'Started' : 'Book'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {selected && (
        <BookModal
          event={selected}
          onClose={() => setSelected(null)}
          onBooked={() => {
            setSelected(null);
            notify('Booking confirmed!');
            load();
          }}
          onError={(m) => notify(m, 'error')}
        />
      )}
    </section>
  );
}

function BookModal({
  event,
  onClose,
  onBooked,
  onError,
}: {
  event: EventItem;
  onClose: () => void;
  onBooked: () => void;
  onError: (message: string) => void;
}) {
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      await api.book(event.id, tickets);
      onBooked();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Booking failed');
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-label={`Book ${event.name}`}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-bold">{event.name}</h3>
        <p className="text-sm text-slate-500">
          {event.venue} · {formatDate(event.date_time)}
        </p>

        <label className="mt-5 block text-sm font-medium" htmlFor="tickets">
          Number of tickets
        </label>
        <input
          id="tickets"
          type="number"
          min={1}
          max={event.seats_available}
          value={tickets}
          onChange={(e) => setTickets(Number(e.target.value))}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <p className="mt-1 text-xs text-slate-500">{event.seats_available} seats available</p>

        <div className="mt-4 flex items-center justify-between rounded-lg bg-indigo-50 px-4 py-3">
          <span className="text-sm text-slate-600">Total</span>
          <span className="text-lg font-bold text-indigo-700">{formatPrice(event.price * (tickets || 0))}</span>
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-lg border border-slate-300 py-2 font-medium hover:bg-slate-50">
            Cancel
          </button>
          <button
            onClick={confirm}
            disabled={busy}
            className="flex-1 rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? 'Booking…' : 'Confirm booking'}
          </button>
        </div>
      </div>
    </div>
  );
}
