import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { DailyTarget } from '@/lib/types';

export function useDailyTargets() {
  const [targets, setTargets] = useState<DailyTarget | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('daily_targets')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      setTargets(data);
      setLoading(false);
    })();
  }, []);

  return { targets, setTargets, loading };
}
