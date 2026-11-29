interface MacroBarProps {
  label: string;
  value: number;
  goal: number;
  unit?: string;
  color: string;
}

export function MacroBar({ label, value, goal, unit = 'g', color }: MacroBarProps) {
  const pct = goal > 0 ? Math.min((value / goal) * 100, 100) : 0;
  const remaining = Math.max(goal - value, 0);

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-slate-300">{label}</span>
        <span className="text-xs text-slate-400 tabular-nums">
          {Math.round(value)} / {goal}{unit}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-ink-700">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${pct}%`, transition: 'width 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </div>
      <div className="text-right text-[11px] text-slate-500 tabular-nums">
        {remaining > 0 ? `${Math.round(remaining)}${unit} left` : 'Goal met'}
      </div>
    </div>
  );
}
