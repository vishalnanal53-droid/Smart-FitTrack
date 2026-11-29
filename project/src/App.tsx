import { useEffect, useState } from 'react';
import { LayoutDashboard, Utensils, Dumbbell, TrendingUp, Flame } from 'lucide-react';
import { DateNav } from '@/components/DateNav';
import { Dashboard } from '@/pages/Dashboard';
import { FoodDiary } from '@/pages/FoodDiary';
import { Workouts } from '@/pages/Workouts';
import { Progress } from '@/pages/Progress';

type Page = 'dashboard' | 'food' | 'workouts' | 'progress';

const navItems: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'food', label: 'Food Diary', icon: Utensils },
  { id: 'workouts', label: 'Workouts', icon: Dumbbell },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
];

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [date, setDate] = useState(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [page]);

  return (
    <div className="flex min-h-screen bg-ink-950 text-slate-200">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-ink-800 bg-ink-900 transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-ink-800 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lime-400 to-emerald-500">
            <Flame size={20} className="text-ink-950" />
          </div>
          <div>
            <div className="font-display text-lg font-bold text-white">FitTrack</div>
            <div className="text-[11px] text-slate-500">Smart Fitness Tracker</div>
          </div>
        </div>
        <nav className="space-y-1 p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? 'bg-lime-400/10 text-lime-400'
                    : 'text-slate-400 hover:bg-ink-800 hover:text-white'
                }`}
              >
                <Icon size={20} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-ink-800 p-4">
          <div className="rounded-xl bg-ink-800 p-4">
            <div className="text-xs font-medium text-slate-400">Daily Reminder</div>
            <div className="mt-1 text-xs text-slate-500">
              Stay consistent — your future self will thank you.
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink-800 bg-ink-950/80 px-4 backdrop-blur-lg lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-400 hover:bg-ink-700 hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <h1 className="font-display text-xl font-bold text-white">
              {navItems.find((n) => n.id === page)?.label}
            </h1>
          </div>
          {page !== 'progress' && <DateNav date={date} onChange={setDate} />}
        </header>

        <main className="flex-1 p-4 lg:p-8">
          {page === 'dashboard' && <Dashboard date={date} onNavigate={setPage} />}
          {page === 'food' && <FoodDiary date={date} />}
          {page === 'workouts' && <Workouts date={date} />}
          {page === 'progress' && <Progress />}
        </main>
      </div>
    </div>
  );
}
