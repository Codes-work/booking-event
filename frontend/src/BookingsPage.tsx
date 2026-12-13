import { useEffect, useState } from 'react';
import { api, formatDate, formatPrice, type BookingItem } from './api';

type Props = { notify: (message: string, kind?: 'ok' | 'error') => void };

export default function BookingsPage({ notify }: Props) {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await api.myBookings();
      setBookings(data.bookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load bookings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(id: number) {
    if (!window.confirm('Cancel this booking? Your tickets will be released.')) return;
    setCancelling(id);
    try {
      await api.cancelBooking(id);
      notify('Booking cancelled.');
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not cancel', 'error');
    } finally {
      setCancelling(null);
    }
  }

  return (
    <section>
      <div className="mb-6">
        <h2 className="text-2xl font-bold">My bookings</h2>
        <p className="text-sm text-slate-500">Your tickets, past and present.</p>
      </div>

      {loading && <p className="text-slate-500">Loading bookings…</p>}
      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-rose-700">
          {error}
        </p>
      )}
      {!loading && !error && bookings.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          You have no bookings yet.
        </div>
      )}

      <div className="space-y-4">
        {bookings.map((b) => {
          const title = b.event_name ?? b.name ?? `Event #${b.event_id ?? ''}`;
          const confirmed = b.status === 'confirmed';
          // Cancellation is only offered while the event has not started (the server enforces this too).
          const started = b.date_time ? new Date(b.date_time).getTime() <= Date.now() : false;
          const canCancel = confirmed && !started;
          return (
            <article key={b.id} className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      confirmed ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {b.venue ? `${b.venue} · ` : ''}
                  {formatDate(b.date_time)}
                </p>
                <p className="mt-1 text-sm">
                  {b.tickets} ticket{b.tickets === 1 ? '' : 's'} · <span className="font-semibold">{formatPrice(b.total_price)}</span>
                  {b.booked_at && <span className="text-slate-400"> · booked {formatDate(b.booked_at)}</span>}
                </p>
              </div>
              {canCancel && (
                <button
                  onClick={() => cancel(b.id)}
                  disabled={cancelling === b.id}
                  className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                >
                  {cancelling === b.id ? 'Cancelling…' : 'Cancel'}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
