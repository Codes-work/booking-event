import { useCallback, useEffect, useState } from 'react';
import { clearToken, getToken, sessionFromToken, type Session } from './api';
import AuthPage from './AuthPage';
import EventsPage from './EventsPage';
import BookingsPage from './BookingsPage';
import AdminPage from './AdminPage';

type View = 'events' | 'bookings' | 'admin';
type Toast = { message: string; kind: 'ok' | 'error' } | null;

export default function App() {
  const [session, setSession] = useState<Session | null>(() => sessionFromToken(getToken()));
  const [view, setView] = useState<View>('events');
  const [toast, setToast] = useState<Toast>(null);

  const notify = useCallback((message: string, kind: 'ok' | 'error' = 'ok') => setToast({ message, kind }), []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  if (!session) {
    return <AuthPage onLoggedIn={(token) => setSession(sessionFromToken(token))} />;
  }

  const isAdmin = session.role === 'admin';
  const tabs: { id: View; label: string }[] = [
    { id: 'events', label: 'Events' },
    { id: 'bookings', label: 'My bookings' },
    ...(isAdmin ? [{ id: 'admin' as View, label: 'Admin' }] : []),
  ];

  function logout() {
    clearToken();
    setSession(null);
    setView('events');
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2 text-lg font-bold">
            <span>🎟</span> EventHub
          </div>
          <nav className="flex items-center gap-1 text-sm font-medium">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setView(t.id)}
                className={`rounded-lg px-3 py-1.5 transition ${view === t.id ? 'bg-white/25' : 'hover:bg-white/15'}`}
              >
                {t.label}
              </button>
            ))}
            <button onClick={logout} className="ml-2 rounded-lg border border-white/40 px-3 py-1.5 hover:bg-white/15">
              Log out
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {view === 'events' && <EventsPage notify={notify} />}
        {view === 'bookings' && <BookingsPage notify={notify} />}
        {view === 'admin' && isAdmin && <AdminPage notify={notify} />}
      </main>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg px-5 py-3 text-sm font-medium text-white shadow-lg ${
            toast.kind === 'ok' ? 'bg-emerald-600' : 'bg-rose-600'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
