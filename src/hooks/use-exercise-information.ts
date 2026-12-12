import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
export const exerciseNameKey = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function useExerciseInformation(names: string[]) {
  const unique = [...new Set(names)].sort();
  return useQuery({
    queryKey: ['exercise-information', unique],
    enabled: unique.length > 0,
    staleTime: 15 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from('exercise_library')
        .select('name,image_url,description,technique_tip').in('name', unique).eq('active', true);
      if (error) throw error;
      return Object.fromEntries((data ?? []).map(row => [exerciseNameKey(row.name), row]));
    },
  });
}
