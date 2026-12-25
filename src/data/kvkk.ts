// KVKK hakları: kişisel verilerin bir kopyasını indirme ve silme talebi.
import { useCallback, useEffect, useState } from 'react';
import { Platform, Share } from 'react-native';

import { supabase } from '@/lib/supabase';

// Sporcuya bağlı kayıtlar (athlete_id sütunu olan tablolar)
const ATHLETE_TABLES = [
  'wellness', 'club_logs', 'test_results', 'measurement_notes', 'cmj_checks', 'injuries', 'attendance', 'program_complete', 'program_done',
  'programs', 'matches', 'gps_data', 'fit_plans', 'fit_logs', 'dev_profiles', 'packages', 'appointments', 'payments', 'ai_reports', 'guardians', 'health_logs', 'health_goals', 'body_comp', 'exos_assessments', 'exos_skill_approvals', 'exos_analysis', 'breathwork_logs', 'circadian_checkins', 'ltad_profiles', 'ltad_screens', 'parent_invites',
];
// Birincil anahtarı "id" olmayan tablolar: sayfalı okumada sıra sabit kalsın
const KEYS: Record<string, string[]> = {
  attendance: ['day', 'session'], health_logs: ['day'], health_goals: ['athlete_id'], program_done: ['program_id', 'item_id', 'day'],
  dev_profiles: ['athlete_id'], parent_invites: ['code'], fit_logs: ['plan_id', 'week', 'day_idx', 'item_id'], guardians: ['parent_id'],
  program_complete: ['program_id', 'day'], ltad_profiles: ['athlete_id'], ltad_screens: ['day'],
};
const PAGE = 1000; // sunucu bir istekte en çok bu kadar satır verir
type Page = { data: unknown[] | null; error: { message: string } | null };
/** Bütün satırlar. Bir sayfa bile okunamazsa hata verir: eksik dosya "verileriniz" diye verilmez. */
async function readAll(page: (from: number, to: number) => PromiseLike<Page>) {
  const out: unknown[] = [];
  for (;;) {
    const { data, error } = await page(out.length, out.length + PAGE - 1);
    if (error || !data) throw new Error(error?.message ?? 'okunamadı');
    out.push(...data);
    if (data.length < PAGE) return out;
  }
}

export type DelReq = { id: number; target_id: string; requested_by: string | null; reason: string | null; created_at: string };

/** Kişinin (ve velinin çocuklarının) verilerini tek bir JSON belgesinde toplar */
export async function collectData(selfId: string, childIds: string[] = []) {
  const people = [selfId, ...childIds];
  const out: Record<string, unknown> = { olusturma: new Date().toISOString(), aciklama: 'KVKK md. 11 kapsamında kişisel veri kopyası. AKM Atletik Performans uygulaması.' };
  const { data: prof, error: pe } = await supabase.from('profiles').select('*').in('id', people);
  if (pe) throw new Error(pe.message);
  for (const id of people) {
    const rec: Record<string, unknown> = { profil: (prof ?? []).find((p) => p.id === id) ?? null };
    await Promise.all(ATHLETE_TABLES.map(async (t) => {
      const rows = await readAll((from, to) => {
        const q = supabase.from(t).select('*').eq('athlete_id', id);
        return (KEYS[t] ?? ['id']).reduce((x, k) => x.order(k), q).range(from, to);
      });
      if (rows.length) rec[t] = rows;
    }));
    const tl = await readAll((from, to) => supabase.from('train_sessions').select('*, train_blocks(*, train_sets(*))').eq('athlete_id', id).order('id').range(from, to));
    if (tl.length) rec.antrenman_gunlugu = tl;
    const msgs = await readAll((from, to) => supabase.from('messages').select('created_at, kind, body, sender_id, athlete_id').or(`athlete_id.eq.${id},sender_id.eq.${id}`).order('id').range(from, to));
    if (msgs.length) rec.messages = msgs;
    out[id === selfId ? 'ben' : `cocuk_${id.slice(0, 8)}`] = rec;
  }
  if (childIds.length) {
    const { data: g, error } = await supabase.from('guardians').select('*').eq('parent_id', selfId);
    if (error) throw new Error(error.message);
    out.veli_baglantilari = g ?? [];
  }
  return out;
}

export async function downloadJson(fileName: string, obj: unknown) {
  const text = JSON.stringify(obj, null, 2);
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } else {
    await Share.share({ title: fileName, message: text });
  }
}

/** Verilen kişiler için bekleyen silme talepleri */
export function useDeletion(ids: string[]) {
  const [list, setList] = useState<DelReq[] | null>(null);
  const key = ids.join();
  const load = useCallback(async () => {
    if (!ids.length) return setList([]);
    const { data } = await supabase.from('deletion_requests').select('*').in('target_id', ids);
    setList((data as DelReq[]) ?? []);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);
  const request = async (target: string, me: string, reason: string) => {
    const { error } = await supabase.from('deletion_requests').insert({ target_id: target, requested_by: me, reason: reason.trim() || null });
    await load(); return error ? 'Talep gönderilemedi. Tekrar dene.' : null;
  };
  const cancel = async (id: number) => { await supabase.from('deletion_requests').delete().eq('id', id); await load(); };
  return { list, request, cancel, reload: load };
}

/** Antrenör: tüm talepler */
export function useAllDeletions() {
  const [list, setList] = useState<(DelReq & { profiles: { full_name: string; avatar_path: string | null; role: string } | null })[]>([]);
  const load = useCallback(async () => {
    const { data } = await supabase.from('deletion_requests').select('*, profiles!deletion_requests_target_id_fkey(full_name, avatar_path, role)').order('created_at');
    setList((data as never) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);
  const approve = async (r: { target_id: string }) => {
    // Önce fotoğraflar (eskiler dahil): hesap silindikten sonra kime ait oldukları bulunamaz
    const box = supabase.storage.from('avatars'), fail = 'fotoğraflar silinemedi, hesap duruyor. Tekrar dene.';
    const { data: files, error: le } = await box.list(r.target_id, { limit: 1000 });
    if (le) return fail;
    if (files?.length) {
      const { data: gone, error: re } = await box.remove(files.map((f) => `${r.target_id}/${f.name}`));
      if (re || (gone?.length ?? 0) < files.length) return fail;
    }
    const { error } = await supabase.rpc('delete_account', { target: r.target_id });
    await load(); return error ? error.message : null;
  };
  return { list, approve, reload: load };
}
