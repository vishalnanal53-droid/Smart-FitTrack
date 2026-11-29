import { ChevronLeft, ChevronRight } from 'lucide-react';
import { relativeDateLabel } from '@/lib/utils';

interface DateNavProps {
  date: Date;
  onChange: (date: Date) => void;
}

export function DateNav({ date, onChange }: DateNavProps) {
  const goPrev = () => {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    onChange(d);
  };
  const goNext = () => {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    onChange(d);
  };
  const goToday = () => onChange(new Date());

  const isFuture = date.toDateString() === new Date().toDateString();

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={goPrev}
        className="rounded-lg p-2 text-slate-400 transition hover:bg-ink-700 hover:text-white"
        aria-label="Previous day"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={goToday}
        className="min-w-[180px] rounded-lg px-3 py-2 text-center transition hover:bg-ink-700"
      >
        <div className="text-sm font-semibold text-white">{relativeDateLabel(date)}</div>
        <div className="text-xs text-slate-500">
          {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      </button>
      <button
        onClick={goNext}
        disabled={isFuture}
        className="rounded-lg p-2 text-slate-400 transition hover:bg-ink-700 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
        aria-label="Next day"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
