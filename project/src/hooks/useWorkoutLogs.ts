import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { WorkoutLog } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export function useWorkoutLogs(date: Date) {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('workout_logs')
      .select('*')
      .eq('log_date', formatDate(date))
      .order('created_at', { ascending: true });
    setLogs(data ?? []);
    setLoading(false);
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  return { logs, setLogs, loading, reload: load };
}
