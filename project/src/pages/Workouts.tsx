import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, X, Trash2, Dumbbell, Clock, Edit3 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useWorkoutLogs } from '@/hooks/useWorkoutLogs';
import type { Exercise, WorkoutLog } from '@/lib/types';
import { formatDate, round } from '@/lib/utils';

interface WorkoutsProps {
  date: Date;
}

export function Workouts({ date }: WorkoutsProps) {
  const { logs, loading, reload } = useWorkoutLogs(date);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WorkoutLog | null>(null);

  const totalSets = logs.reduce((s, l) => s + l.sets, 0);
  const totalVolume = logs.reduce((s, l) => s + l.weight * l.sets * l.reps, 0);
  const totalDuration = logs.reduce((s, l) => s + l.duration_minutes, 0);

  const muscleGroups = useMemo(() => {
    const groups: Record<string, WorkoutLog[]> = {};
    for (const log of logs) {
      if (!groups[log.muscle_group]) groups[log.muscle_group] = [];
      groups[log.muscle_group].push(log);
    }
    return groups;
  }, [logs]);

  const handleDelete = async (id: string) => {
    await supabase.from('workout_logs').delete().eq('id', id);
    reload();
  };

  if (loading) {
    return <div className="flex h-64 items-center justify-center text-slate-500">Loading workouts...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-400/10">
              <Dumbbell size={16} className="text-teal-400" />
            </div>
            <div>
              <div className="text-xs text-slate-500">Exercises</div>
              <div className="text-xl font-bold text-white">{logs.length}</div>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime-400/10">
              <span className="text-lime-400 text-sm font-bold">∑</span>
            </div>
            <div>
              <div className="text-xs text-slate-500">Total Sets</div>
              <div className="text-xl font-bold text-white">{totalSets}</div>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-400/10">
              <span className="text-orange-400 text-sm font-bold">kg</span>
            </div>
            <div>
              <div className="text-xs text-slate-500">Volume</div>
              <div className="text-xl font-bold text-white tabular-nums">{round(totalVolume, 0)}</div>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-400/10">
              <Clock size={16} className="text-indigo-400" />
            </div>
            <div>
              <div className="text-xs text-slate-500">Duration</div>
              <div className="text-xl font-bold text-white">{totalDuration}<span className="text-sm text-slate-500"> min</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Exercise logs */}
      <div className="rounded-2xl border border-ink-800 bg-ink-900 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-white">Today's Workout</h2>
          <button
            onClick={() => { setEditing(null); setModalOpen(true); }}
            className="flex items-center gap-1.5 rounded-lg bg-teal-400/10 px-3 py-2 text-sm font-medium text-teal-400 transition hover:bg-teal-400/20"
          >
            <Plus size={16} /> Log Exercise
          </button>
        </div>
        {logs.length === 0 ? (
          <div className="py-10 text-center">
            <Dumbbell className="mx-auto mb-3 text-slate-600" size={36} />
            <p className="text-sm text-slate-500">No exercises logged yet today</p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-3 rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-ink-950 transition hover:bg-teal-500"
            >
              Log your first exercise
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {Object.entries(muscleGroups).map(([group, groupLogs]) => (
              <div key={group}>
                <div className="mb-2 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-teal-400" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">{group}</h3>
                </div>
                <div className="space-y-2">
                  {groupLogs.map((log) => (
                    <div key={log.id} className="group flex items-center justify-between rounded-xl bg-ink-800 px-4 py-3 transition hover:bg-ink-700">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-700">
                          <Dumbbell size={16} className="text-teal-400" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-white">{log.exercise_name}</div>
                          <div className="text-xs text-slate-500 tabular-nums">
                            {log.sets > 0 ? `${log.sets} × ${log.reps} @ ${round(log.weight)}kg` : ''}
                            {log.sets > 0 && log.duration_minutes > 0 ? ' · ' : ''}
                            {log.duration_minutes > 0 ? `${log.duration_minutes} min` : ''}
                          </div>
                          {log.notes && <div className="mt-0.5 text-xs text-slate-600 italic">"{log.notes}"</div>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setEditing(log); setModalOpen(true); }}
                          className="text-slate-600 opacity-0 transition hover:text-teal-400 group-hover:opacity-100"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(log.id)}
                          className="text-slate-600 opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <AddExerciseModal
          date={date}
          editing={editing}
          onClose={() => { setModalOpen(false); setEditing(null); }}
          onSaved={() => { reload(); setModalOpen(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

interface AddExerciseModalProps {
  date: Date;
  editing: WorkoutLog | null;
  onClose: () => void;
  onSaved: () => void;
}

function AddExerciseModal({ date, editing, onClose, onSaved }: AddExerciseModalProps) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Exercise | null>(null);
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);
  const [weight, setWeight] = useState(20);
  const [duration, setDuration] = useState(0);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('exercises').select('*').order('name');
      setExercises(data ?? []);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (editing) {
      const ex = exercises.find((e) => e.id === editing.exercise_id) ?? null;
      setSelected(ex);
      setSets(editing.sets);
      setReps(editing.reps);
      setWeight(editing.weight);
      setDuration(editing.duration_minutes);
      setNotes(editing.notes ?? '');
    }
  }, [editing, exercises]);

  const filtered = useMemo(() => {
    if (!search.trim()) return exercises;
    const q = search.toLowerCase();
    return exercises.filter(
      (e) => e.name.toLowerCase().includes(q) || e.muscle_group.toLowerCase().includes(q) || e.category.toLowerCase().includes(q),
    );
  }, [exercises, search]);

  const grouped = useMemo(() => {
    const cats: Record<string, Exercise[]> = {};
    for (const ex of filtered) {
      if (!cats[ex.category]) cats[ex.category] = [];
      cats[ex.category].push(ex);
    }
    return cats;
  }, [filtered]);

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    const payload = {
      exercise_id: selected.id,
      log_date: formatDate(date),
      exercise_name: selected.name,
      category: selected.category,
      muscle_group: selected.muscle_group,
      sets,
      reps,
      weight,
      duration_minutes: duration,
      notes: notes.trim() || null,
    };
    if (editing) {
      await supabase.from('workout_logs').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('workout_logs').insert(payload);
    }
    setSaving(false);
    onSaved();
  };

  const isCardio = selected?.category === 'Cardio';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-fade-in" onClick={onClose}>
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Dumbbell size={18} className="text-teal-400" />
            <h3 className="font-display text-base font-semibold text-white">
              {editing ? 'Edit Exercise' : 'Log Exercise'}
            </h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-ink-700 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {selected ? (
          <div className="p-5">
            <button
              onClick={() => setSelected(null)}
              className="mb-4 text-xs text-slate-400 transition hover:text-teal-400"
            >
              ← Back to list
            </button>
            <div className="rounded-xl bg-ink-800 p-4">
              <div className="text-lg font-semibold text-white">{selected.name}</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="rounded-md bg-ink-700 px-2 py-0.5 text-xs text-slate-400">{selected.category}</span>
                <span className="rounded-md bg-ink-700 px-2 py-0.5 text-xs text-slate-400">{selected.muscle_group}</span>
                {selected.equipment && (
                  <span className="rounded-md bg-ink-700 px-2 py-0.5 text-xs text-slate-400">{selected.equipment}</span>
                )}
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {!isCardio ? (
                <div className="grid grid-cols-3 gap-3">
                  <NumberField label="Sets" value={sets} onChange={setSets} step={1} min={1} />
                  <NumberField label="Reps" value={reps} onChange={setReps} step={1} min={1} />
                  <NumberField label="Weight (kg)" value={weight} onChange={setWeight} step={2.5} min={0} />
                </div>
              ) : null}
              <NumberField label="Duration (min)" value={duration} onChange={setDuration} step={5} min={0} />
              <div>
                <label className="text-xs font-medium text-slate-400">Notes (optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="How did it feel?"
                  className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:border-teal-400 focus:outline-none"
                />
              </div>
            </div>

            {!isCardio && (
              <div className="mt-4 rounded-lg bg-ink-800 px-4 py-2.5 text-center text-sm text-slate-400">
                Volume: <span className="font-bold text-teal-400 tabular-nums">{round(sets * reps * weight, 0)} kg</span>
              </div>
            )}

            <button
              onClick={handleSave}
              disabled={saving}
              className="mt-5 w-full rounded-xl bg-teal-400 py-3 text-sm font-bold text-ink-950 transition hover:bg-teal-500 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editing ? 'Update Exercise' : 'Add to Workout'}
            </button>
          </div>
        ) : (
          <div className="p-5">
            <div className="relative mb-3">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exercises..."
                className="w-full rounded-lg border border-ink-700 bg-ink-800 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-600 focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div className="max-h-[340px] space-y-1 overflow-y-auto">
              {loading ? (
                <div className="py-8 text-center text-sm text-slate-500">Loading exercises...</div>
              ) : Object.keys(grouped).length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500">No exercises found</div>
              ) : (
                Object.entries(grouped).map(([cat, catExs]) => (
                  <div key={cat}>
                    <div className="sticky top-0 bg-ink-900 px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                      {cat}
                    </div>
                    {catExs.map((ex) => (
                      <button
                        key={ex.id}
                        onClick={() => setSelected(ex)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition hover:bg-ink-800"
                      >
                        <div>
                          <div className="text-sm font-medium text-white">{ex.name}</div>
                          <div className="text-xs text-slate-500">{ex.muscle_group}{ex.equipment ? ` · ${ex.equipment}` : ''}</div>
                        </div>
                        <Plus size={16} className="text-slate-600" />
                      </button>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  step,
  min,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step: number;
  min: number;
}) {
  return (
    <div>
      <label className="text-xs font-medium text-slate-400">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || min)}
        step={step}
        min={min}
        className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-center text-sm font-bold text-white tabular-nums focus:border-teal-400 focus:outline-none"
      />
    </div>
  );
}
