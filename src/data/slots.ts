// Online randevu: antrenörün açtığı boş saatler. Sporcu/veli book_slot ile alır, cancel_booking ile (24 saat kala) iptal eder.
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type Slot = { id: number; starts_at: string; minutes: number; appointment_id: number | null };

export function useSlots(days = 28) {
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    const to = new Date(Date.now() + days * 86400000).toISOString();
    const { data, error } = await supabase.from('availability_slots').select('id, starts_at, minutes, appointment_id')
      .gte('starts_at', new Date().toISOString()).lte('starts_at', to).order('starts_at');
    setErr(error ? 'Boş saatler yüklenemedi.' : '');
    setSlots((data ?? []) as Slot[]);
  }, [days]);
  useEffect(() => { load(); }, [load]);
  return { slots, err, reload: load };
}

// Sunucudan gelen Türkçe hata metnini ayıkla
export const rpcMsg = (m: string) => {
  const known = ['Bu saat dolu', 'Bu saat geçti', 'En çok 3', 'İptal en geç', 'Hesap onaylı değil', 'Yetki yok', 'Randevu planlı değil'];
  const k = known.find((x) => m.includes(x));
  if (k) return m.slice(m.indexOf(k)).split('\n')[0];
  if (/network|fetch/i.test(m)) return 'İnternet bağlantısı yok gibi görünüyor.';
  return 'İşlem yapılamadı. Sayfayı yenileyip tekrar dene.';
};

export const book = (slot: number, athleteId: string) => supabase.rpc('book_slot', { slot, target: athleteId });
export const cancelBooking = (appt: number) => supabase.rpc('cancel_booking', { appt });
export const canCancel = (startsAt: string) => new Date(startsAt).getTime() - Date.now() >= 24 * 3600000;
