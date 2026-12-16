// Velinin birden fazla çocuğu varsa seçim çipleri
import { Chip, Row } from '@/components/ui';
import type { Profile } from '@/lib/supabase';

export function ChildPicker({ kids, sel, onSel }: { kids: Profile[]; sel: string | null; onSel: (id: string) => void }) {
  if (kids.length < 2) return null;
  return <Row style={{ flexWrap: 'wrap' }}>{kids.map((k) => <Chip key={k.id} text={k.full_name} on={sel === k.id} onPress={() => onSel(k.id)} />)}</Row>;
}
