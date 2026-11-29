import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { WeightEntry } from '@/lib/types';

export function useWeightEntries() {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('weight_entries')
      .select('*')
      .order('entry_date', { ascending: true });
    setEntries(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { entries, setEntries, loading, reload: load };
}
