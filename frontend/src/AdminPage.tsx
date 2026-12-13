import { useState, type FormEvent } from 'react';
import { api } from './api';

type Props = { notify: (message: string, kind?: 'ok' | 'error') => void };

const empty = { code: '', name: '', venue: '', category: '', dateTime: '', price: '', seats: '' };

export default function AdminPage({ notify }: Props) {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.createEvent({
        code: form.code.trim(),
        name: form.name,
        venue: form.venue,
        category: form.category,
        date_time: new Date(form.dateTime).toISOString(),
        price: Number(form.price),
        seats_available: Number(form.seats),
      });
      notify('Event created.');
      setForm(empty);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create event', 'error');
    } finally {
      setBusy(false);
    }
  }

  const input =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200';

  return (
    <section className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Admin: add an event</h2>
        <p className="text-sm text-slate-500">
          Only admins can create events. Editing, deleting and adding seats are not available in this version.
        </p>
      </div>

      <form onSubmit={submit} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2">
        <Field label="Event code" htmlFor="code">
          <input id="code" className={input} value={form.code} onChange={set('code')} required />
        </Field>
        <Field label="Name" htmlFor="ename">
          <input id="ename" className={input} value={form.name} onChange={set('name')} required />
        </Field>
        <Field label="Venue" htmlFor="venue">
          <input id="venue" className={input} value={form.venue} onChange={set('venue')} required />
        </Field>
        <Field label="Category" htmlFor="category">
          <input id="category" className={input} placeholder="concert, conference, sports…" value={form.category} onChange={set('category')} required />
        </Field>
        <Field label="Date and time" htmlFor="dt">
          <input id="dt" type="datetime-local" className={input} value={form.dateTime} onChange={set('dateTime')} required />
        </Field>
        <Field label="Ticket price (₹)" htmlFor="price">
          <input id="price" type="number" min="0" step="any" className={input} value={form.price} onChange={set('price')} required />
        </Field>
        <Field label="Seats available" htmlFor="seats">
          <input id="seats" type="number" min="0" step="1" className={input} value={form.seats} onChange={set('seats')} required />
        </Field>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? 'Saving…' : 'Create event'}
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}
