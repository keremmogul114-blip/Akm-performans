// Grup seçici: seçili çalışma alanının (Takım / Bireysel) grupları; sporcusu olmayan grup gizlenir.
import { useEffect } from 'react';

import { Segmented } from '@/components/ui';
import { ALL, groupLabel, groupsOf } from '@/data/groups';
import { useMode } from '@/data/mode';

/** people: grup sayıları için sporcuların team_group değerleri. all: "Tümü" seçeneği */
export function GroupPicker({ value, onChange, people, all }: { value: string; onChange: (g: string) => void; people?: (string | null | undefined)[]; all?: boolean }) {
  const [mode] = useMode();
  const base = groupsOf(mode);
  const count = (g: string) => people?.filter((x) => x === g).length ?? 0;
  const shown = people && base.some((g) => count(g) > 0) ? base.filter((g) => count(g) > 0) : [...base];
  const opts = all && shown.length > 1 ? [ALL, ...shown] : shown;
  useEffect(() => { if (!opts.includes(value)) onChange(opts[0]); }, [mode, opts.join(), value]); // eslint-disable-line react-hooks/exhaustive-deps
  if (opts.length < 2) return null;
  return (
    <Segmented items={opts.map((g) => ({ k: g, l: g === ALL ? 'Tümü' : groupLabel(g), n: people ? (g === ALL ? shown.reduce((s, x) => s + count(x), 0) : count(g)) : undefined }))}
      value={value} onChange={onChange} />
  );
}
