import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { FoodLog } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export function useFoodLogs(date: Date) {
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('food_logs')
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
