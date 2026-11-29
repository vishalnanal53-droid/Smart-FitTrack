interface CalorieRingProps {
  consumed: number;
  goal: number;
  size?: number;
}

export function CalorieRing({ consumed, goal, size = 200 }: CalorieRingProps) {
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const remaining = Math.max(goal - consumed, 0);
  const over = Math.max(consumed - goal, 0);
  const pct = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const offset = circumference * (1 - pct);

  const displayValue = over > 0 ? over : remaining;
  const displayLabel = over > 0 ? 'Over' : 'Remaining';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1a2422"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={over > 0 ? '#fb923c' : '#a3e635'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold text-white font-display tabular-nums">
          {Math.round(displayValue).toLocaleString()}
        </span>
        <span className={`text-sm font-medium ${over > 0 ? 'text-orange-400' : 'text-slate-400'}`}>
          {displayLabel}
        </span>
        <span className="mt-1 text-xs text-slate-500">
          {Math.round(consumed).toLocaleString()} / {goal.toLocaleString()} kcal
        </span>
      </div>
    </div>
  );
}
