// Antrenman günlüğü seans kartı (koyu). Başlık + ⋯ menü, sporcu notu, daraltılabilir egzersiz blokları,
// dinamik sütunlu set tablosu (birimler hücrenin sağında soluk), + Add set, seansı tamamlama.
// Yetkiler arayüzde de uygulanır; asıl kontrol veritabanında (0018).
import { ReactNode, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { useWide } from '@/components/ui';
import {
  addBlock, addSet, blockSummary, cellVal, cloneSession, createSession, deleteBlock, deleteSession, deleteSet, editText, Metric, MetricType, newBlock, nextSet,
  num, saveTemplate, sessionProgress, setEntered, show, TBlock, TSession, TSet, updateSession, updateSet,
} from '@/data/trainlog';
import { parseTr, today, trDate } from '@/lib/dates';
import { C, F } from '@/theme';

// Koyu kart paleti (marka: siyah zemin, zümrüt vurgu)
const D = {
  card: C.black, surface: '#151917', row: '#1B201E', line: '#2A302D', text: C.white, text2: C.onDark, mute: '#7D8883', unit: '#66706B',
  green: C.emerald, greenBg: 'rgba(0,176,120,0.10)', bad: '#F08A8A', input: '#0F1211',
};
export type Role = 'antrenor' | 'sporcu' | 'veli';
type Props = {
  session: TSession; role: Role; types?: MetricType[] | null;
  onChange: (s: TSession | null) => void;                 // null: silindi
  onCopied?: (s: TSession) => void;                       // kopya oluşturuldu (aynı sporcu)
  athletes?: { id: string; name: string }[];              // antrenör: başka sporculara atama
  onTemplate?: () => void;
};

export function TrainSessionCard({ session: s, role, types, onChange, onCopied, athletes, onTemplate }: Props) {
  const coach = role === 'antrenor';
  const own = role === 'sporcu';
  const selfMade = s.source === 'sporcu';
  const canStructure = coach || (own && selfMade);           // blok ekle/sil, başlık, tarih
  const canDelete = coach || (own && selfMade);
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState<null | 'edit' | 'finish' | 'assign' | 'block' | 'template' | 'confirmDel'>(null);
  const [err, setErr] = useState('');
  const [note, setNote] = useState(s.note ?? '');
  const [coachNote, setCoachNote] = useState(s.coach_note ?? '');
  useEffect(() => { setNote(s.note ?? ''); setCoachNote(s.coach_note ?? ''); }, [s.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const prog = sessionProgress(s);
  const allClosed = s.blocks.length > 0 && s.blocks.every((b) => closed[b.id]);
  const fail = (e: { message: string } | null) => { if (e) setErr(e.message.includes('değiştirilemez') ? e.message : 'Kaydedilemedi: ' + e.message); return !!e; };
  const patchBlock = (b: TBlock) => onChange({ ...s, blocks: s.blocks.map((x) => (x.id === b.id ? b : x)) });

  const saveNote = async () => {
    if ((s.note ?? '') === note.trim()) return;
    if (!fail((await updateSession(s.id, { note: note.trim() || null })).error)) onChange({ ...s, note: note.trim() || null });
  };
  const saveCoachNote = async () => {
    if ((s.coach_note ?? '') === coachNote.trim()) return;
    if (!fail((await updateSession(s.id, { coach_note: coachNote.trim() || null })).error)) onChange({ ...s, coach_note: coachNote.trim() || null });
  };

  return (
    <View style={{ backgroundColor: D.card, borderRadius: 14, padding: 16, gap: 12 }}>
      {/* Başlık satırı */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, zIndex: 5 }}>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ fontFamily: F.h, fontSize: 20, color: D.text }}>{s.title}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 13, color: D.mute }}>
            {[trDate(s.day), selfMade ? 'Kendi seansı' : 'Antrenör planı', prog.total ? `${prog.done}/${prog.total} set` : null,
              s.done_at ? `Tamamlandı${s.rpe ? ` · zorluk (RPE) ${s.rpe}` : ''}${s.minutes ? ` · ${s.minutes} dk` : ''}` : null].filter(Boolean).join('  ·  ')}
          </Text>
        </View>
        {role !== 'veli' && (
          <View>
            <Pressable accessibilityRole="button" accessibilityLabel="Seans menüsü" onPress={() => setMenu(!menu)} hitSlop={8}
              style={{ width: 36, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: menu ? D.row : 'transparent' }}>
              <Text style={{ fontFamily: F.b, fontSize: 17, color: D.text2, marginTop: -6 }}>⋯</Text>
            </Pressable>
            {menu && (
              <View style={{ position: 'absolute', right: 0, top: 36, minWidth: 210, backgroundColor: D.surface, borderRadius: 10, borderWidth: 1, borderColor: D.line, paddingVertical: 6, zIndex: 10 }}>
                {canStructure && <MenuItem t="Düzenle (ad, tarih)" on={() => { setPanel('edit'); setMenu(false); }} />}
                {(own || coach) && <MenuItem t={s.done_at ? 'Tamamlamayı düzenle' : 'Seansı tamamla'} on={() => { setPanel('finish'); setMenu(false); }} />}
                {(own || coach) && <MenuItem t="Bugüne kopyala" on={async () => {
                  setMenu(false);
                  const c = cloneSession(s, s.athlete_id, today(), coach ? 'antrenor' : 'sporcu');
                  if (!fail((await createSession(c)).error)) onCopied?.(c);
                }} />}
                {coach && athletes && <MenuItem t="Başka sporculara ata" on={() => { setPanel('assign'); setMenu(false); }} />}
                {coach && <MenuItem t="Şablon olarak kaydet" on={() => { setPanel('template'); setMenu(false); }} />}
                {canDelete && <MenuItem t="Sil" bad on={() => { setPanel('confirmDel'); setMenu(false); }} />}
              </View>
            )}
          </View>
        )}
      </View>

      {/* Serbest metin notu (sporcu) */}
      {own ? (
        <AutoText value={note} onChangeText={setNote} onBlur={saveNote} maxLength={2000} min={32} label="Seans notu"
          placeholder="Isınma hissi, yoğunluk uyumu, teknik odak (adım ritmi, kol pozisyonu…)"
          style={{ fontFamily: F.r, fontSize: 15, lineHeight: 20, color: D.text, paddingVertical: 6, borderBottomWidth: 1, borderColor: D.line }} />
      ) : s.note ? (
        <View style={{ gap: 2 }}>
          <Text style={{ fontFamily: F.b, fontSize: 12, color: D.mute }}>Sporcu notu</Text>
          <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 20, color: D.text }}>{s.note}</Text>
        </View>
      ) : null}
      {coach ? (
        <AutoText value={coachNote} onChangeText={setCoachNote} onBlur={saveCoachNote} maxLength={1000} min={26} label="Antrenör notu"
          placeholder="Antrenör notu (sporcu görür)"
          style={{ fontFamily: F.r, fontSize: 14, lineHeight: 19, color: D.green, paddingVertical: 3 }} />
      ) : s.coach_note ? <Text style={{ fontFamily: F.s, fontSize: 14, lineHeight: 19, color: D.green }}>Antrenör: {s.coach_note}</Text> : null}

      {panel === 'edit' && <EditPanel s={s} onClose={() => setPanel(null)} onSave={async (title, day) => {
        if (!fail((await updateSession(s.id, { title, day })).error)) { onChange({ ...s, title, day }); setPanel(null); }
      }} />}
      {panel === 'finish' && <FinishPanel s={s} later={!coach && !s.done_at && s.day === today()} onClose={() => setPanel(null)} onSave={async (rpe, minutes, undo) => {
        const p = undo ? { done_at: null, rpe: null, minutes: null } : { done_at: s.done_at ?? new Date().toISOString(), rpe, minutes };
        if (!fail((await updateSession(s.id, p)).error)) { onChange({ ...s, ...p }); setPanel(null); }
      }} />}
      {panel === 'assign' && athletes && <AssignPanel s={s} athletes={athletes} onClose={() => setPanel(null)} />}
      {panel === 'template' && <TemplatePanel s={s} onClose={() => setPanel(null)} onSaved={() => { setPanel(null); onTemplate?.(); }} />}
      {panel === 'confirmDel' && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14, color: D.bad }}>Seans ve tüm setleri silinsin mi?</Text>
          <DarkBtn t="Vazgeç" on={() => setPanel(null)} />
          <DarkBtn t="Sil" bad on={async () => { if (!fail((await deleteSession(s.id)).error)) onChange(null); }} />
        </View>
      )}

      {/* Bloklar */}
      {s.blocks.length > 1 && (
        <Pressable onPress={() => setClosed(Object.fromEntries(s.blocks.map((b) => [b.id, !allClosed])))} accessibilityRole="button" style={{ alignSelf: 'flex-end' }}>
          <Text style={{ fontFamily: F.b, fontSize: 13, color: D.text2 }}>{allClosed ? 'Expand all' : 'Collapse all'}</Text>
        </Pressable>
      )}
      {s.blocks.map((b) => (
        <BlockView key={b.id} b={b} role={role} selfMade={selfMade} canStructure={canStructure} closed={!!closed[b.id]}
          toggle={() => setClosed({ ...closed, [b.id]: !closed[b.id] })} onChange={patchBlock} fail={fail}
          onDelete={async () => { if (!fail((await deleteBlock(b.id)).error)) onChange({ ...s, blocks: s.blocks.filter((x) => x.id !== b.id) }); }} />
      ))}
      {s.blocks.length === 0 && <Text style={{ fontFamily: F.r, fontSize: 14, color: D.mute }}>Henüz egzersiz bloğu yok.</Text>}

      {canStructure && (panel === 'block' && types ? (
        <BlockPicker types={types} onClose={() => setPanel(null)} onPick={async (t, n) => {
          const b = newBlock(s.id, t, s.blocks.length, n, coach ? 'antrenor' : 'sporcu');
          if (!fail((await addBlock(b)).error)) { onChange({ ...s, blocks: [...s.blocks, b] }); setPanel(null); }
        }} />
      ) : (
        <Pressable onPress={() => setPanel('block')} accessibilityRole="button" style={{ paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: D.line, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: D.text2 }}>+ Egzersiz bloğu ekle</Text>
        </Pressable>
      ))}
      {own && !s.done_at && prog.total > 0 && panel !== 'finish' && (
        <Pressable onPress={() => setPanel('finish')} accessibilityRole="button" style={{ paddingVertical: 12, borderRadius: 10, backgroundColor: D.green, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.black }}>Seansı tamamla</Text>
        </Pressable>
      )}
      {err ? <Text style={{ fontFamily: F.s, fontSize: 13, color: D.bad }} onPress={() => setErr('')}>{err}</Text> : null}
    </View>
  );
}

// ——— Blok ve set tablosu ———
const COL = { no: 38, cell: 112, done: 44, del: 30 };
const HEAD = 16;

function BlockView({ b, role, selfMade, canStructure, closed, toggle, onChange, onDelete, fail }: {
  b: TBlock; role: Role; selfMade: boolean; canStructure: boolean; closed: boolean; toggle: () => void;
  onChange: (b: TBlock) => void; onDelete: () => void; fail: (e: { message: string } | null) => boolean;
}) {
  const coach = role === 'antrenor', own = role === 'sporcu';
  const [active, setActive] = useState<string | null>(null);
  const [askDel, setAskDel] = useState(false);
  const wide = useWide();
  const setOf = (x: TSet) => onChange({ ...b, sets: b.sets.map((y) => (y.id === x.id ? x : y)) });

  // Hücre yetkisi: hangi alan (target/actual) düzenlenir, ya da salt okunur
  const fieldFor = (x: TSet, m: Metric): 'target' | 'actual' | null => {
    if (role === 'veli') return null;
    if (coach) return x.added_by === 'antrenor' || selfMade ? 'target' : null;   // sporcunun ek setine dokunmaz
    if (!own) return null;
    if (m.role === 'result') return 'actual';
    return x.added_by === 'sporcu' ? 'target' : null;                             // antrenörün hedefi korunur
  };
  const commit = async (x: TSet, m: Metric, field: 'target' | 'actual', v: number | null) => {
    const bag = { ...x[field] };
    if (v == null) delete bag[m.key]; else bag[m.key] = v;
    if (JSON.stringify(bag) === JSON.stringify(x[field])) return;
    const next = { ...x, [field]: bag };
    setOf(next);
    if (fail((await updateSet(x.id, { [field]: bag })).error)) setOf(x);
  };
  const toggleDone = async (x: TSet) => {
    const next = { ...x, done: !x.done };
    setOf(next);
    if (fail((await updateSet(x.id, { done: next.done })).error)) setOf(x);
  };
  const add = async () => {
    const x = nextSet(b, coach ? 'antrenor' : 'sporcu');
    onChange({ ...b, sets: [...b.sets, x] });
    if (fail((await addSet(x)).error)) onChange(b);
  };
  const remove = async (x: TSet) => {
    onChange({ ...b, sets: b.sets.filter((y) => y.id !== x.id) });
    if (fail((await deleteSet(x.id)).error)) onChange(b);
  };
  const canRemove = (x: TSet) => coach || (own && x.added_by === 'sporcu');
  const canDone = coach || own;
  const doneCount = b.sets.filter((x) => setEntered(x, b.metrics)).length;
  // Sabit sütunla hizalı kalsın diye satır yüksekliği bloğun tamamında aynı: sporcuya "hedef" satırı gösteriliyorsa daha uzun
  const goalRow = !coach && b.metrics.some((m) => m.role === 'result' && b.sets.some((x) => x.target[m.key] != null));
  const rowH = (goalRow ? 60 : 44) + 12 + 3;

  return (
    <View style={{ backgroundColor: D.surface, borderRadius: 14, overflow: 'hidden' }}>
      <Pressable onPress={toggle} accessibilityRole="button" aria-expanded={!closed}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12 }}>
        <Text style={{ flex: 1, fontFamily: F.b, fontSize: 15, color: D.text }}>{blockSummary(b)}</Text>
        {doneCount > 0 && <Text style={{ fontFamily: F.s, fontSize: 12, color: D.green }}>{doneCount}/{b.sets.length}</Text>}
        {canStructure && !closed && (
          <Pressable onPress={() => setAskDel(!askDel)} accessibilityLabel={`${b.name} bloğunu sil`} hitSlop={8}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: D.mute }}>Sil</Text>
          </Pressable>
        )}
        <Text style={{ fontFamily: F.b, fontSize: 14, color: D.text2, transform: [{ rotate: closed ? '180deg' : '0deg' }] }}>⌃</Text>
      </Pressable>
      {askDel && !closed && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingBottom: 10 }}>
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 13, color: D.bad }}>Blok ve setleri silinsin mi?</Text>
          <DarkBtn t="Vazgeç" on={() => setAskDel(false)} />
          <DarkBtn t="Sil" bad on={onDelete} />
        </View>
      )}
      {!closed && (
        <View style={{ paddingHorizontal: 10, paddingBottom: 12, gap: 6 }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {/* Set numaraları: tablo yatay kaysa da solda sabit kalır */}
            <View style={{ width: COL.no, gap: 6 }}>
              <Text style={{ height: HEAD, fontFamily: F.b, fontSize: 12, color: D.mute, textAlign: 'center' }}>Set</Text>
              {b.sets.map((x, i) => {
                const hot = setEntered(x, b.metrics) || active === x.id;
                return (
                  <View key={x.id} style={{ height: rowH, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
                    backgroundColor: hot ? D.greenBg : D.row, borderWidth: 1.5, borderColor: hot ? D.green : D.line }}>
                    <Text style={{ fontFamily: F.h, fontSize: 15, color: hot ? D.green : D.text2 }}>{i + 1}</Text>
                    {x.added_by === 'sporcu' && !selfMade && <Text style={{ fontFamily: F.b, fontSize: 12, color: D.mute }}>Ek</Text>}
                  </View>
                );
              })}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={!wide} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
              <View style={{ gap: 6, minWidth: '100%' }}>
                {/* Sütun başlıkları */}
                <View style={{ flexDirection: 'row', alignItems: 'center', height: HEAD, paddingHorizontal: 8 }}>
                  {b.metrics.map((m) => (
                    <Text key={m.key} style={{ width: COL.cell, marginRight: 6, fontFamily: F.b, fontSize: 12, color: m.role === 'result' ? D.green : D.mute }} numberOfLines={1}>
                      {m.label}
                    </Text>
                  ))}
                  {canDone && <Text style={{ width: COL.done, fontFamily: F.b, fontSize: 12, color: D.mute, textAlign: 'center' }}>✓</Text>}
                </View>
                {b.sets.map((x, i) => {
                  const hot = setEntered(x, b.metrics) || active === x.id;
                  return (
                    <View key={x.id} style={{ flexDirection: 'row', alignItems: goalRow ? 'flex-start' : 'center', height: rowH, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 10,
                      backgroundColor: hot ? D.greenBg : D.row, borderWidth: 1.5, borderColor: hot ? D.green : D.line }}>
                      {b.metrics.map((m) => (
                        <Cell key={m.key} x={x} m={m} field={fieldFor(x, m)} coach={coach} onFocus={() => setActive(x.id)} onBlur={() => setActive(null)}
                          onCommit={(f, v) => commit(x, m, f, v)} />
                      ))}
                      {canDone && (
                        <Pressable onPress={() => toggleDone(x)} accessibilityRole="checkbox" aria-checked={x.done} accessibilityLabel={`${i + 1}. set tamamlandı`}
                          style={{ width: COL.done, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                          <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: x.done ? D.green : D.line, backgroundColor: x.done ? D.green : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                            {x.done && <Text style={{ fontFamily: F.b, fontSize: 14, color: C.black }}>✓</Text>}
                          </View>
                        </Pressable>
                      )}
                      {canRemove(x) && (
                        <Pressable onPress={() => remove(x)} accessibilityRole="button" accessibilityLabel={`${i + 1}. seti sil`} hitSlop={6} style={{ width: COL.del, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                          <Text style={{ fontFamily: F.b, fontSize: 17, color: D.mute }}>×</Text>
                        </Pressable>
                      )}
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
          {(coach || own) && (
            <Pressable onPress={add} accessibilityRole="button" style={{ paddingVertical: 10, alignItems: 'center', borderRadius: 10, backgroundColor: D.row }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: D.text }}>+ Add set</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

// Tek hücre: değer + sağda soluk birim. Sonuç sütunu boşken "0" bekler; antrenörün hedefi altta küçük görünür.
function Cell({ x, m, field, coach, onFocus, onBlur, onCommit }: {
  x: TSet; m: Metric; field: 'target' | 'actual' | null; coach: boolean; onFocus: () => void; onBlur: () => void;
  onCommit: (f: 'target' | 'actual', v: number | null) => void;
}) {
  const stored = field ? x[field][m.key] : cellVal(x, m);
  const yazi = field ? editText(stored) : show(stored);
  const [t, setT] = useState(yazi);
  useEffect(() => { setT(yazi); }, [yazi]);
  // Yalnız gerçekten değişen değer yazılır; anlaşılmayan yazımda eski değer geri gelir
  const kaydet = () => {
    if (!field || t === yazi) return;
    const v = num(t);
    if (v == null && t !== '') setT(yazi); else onCommit(field, v);
  };
  const goal = m.role === 'result' ? x.target[m.key] : undefined;          // sonuç sütununda antrenör hedefi
  const actual = m.role === 'result' ? x.actual[m.key] : undefined;
  // Antrenör, sporcu sonuç girdiyse onu görür (hedef düzenlenmez burada)
  if (coach && m.role === 'result' && actual != null) {
    return (
      <View style={{ width: COL.cell, marginRight: 6, height: 44, paddingHorizontal: 10, borderRadius: 8, backgroundColor: D.input, flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, fontFamily: F.h, fontSize: 15, color: D.green }}>{show(actual)}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 12, color: D.unit }}>{m.unit}</Text>
      </View>
    );
  }
  const editable = !!field;
  const empty = !t;
  return (
    <View style={{ width: COL.cell, marginRight: 6 }}>
      <View style={{ height: 44, paddingHorizontal: 10, borderRadius: 8, backgroundColor: editable ? D.input : 'transparent', borderWidth: editable ? 1 : 0, borderColor: D.line, flexDirection: 'row', alignItems: 'center' }}>
        {editable ? (
          <TextInput value={t} onChangeText={(v) => setT(v.replace(/[^0-9.,]/g, ''))} onFocus={onFocus}
            onBlur={() => { onBlur(); kaydet(); }} onSubmitEditing={kaydet}
            keyboardType="decimal-pad" accessibilityLabel={`${m.label} (${m.unit})`}
            placeholder={m.role === 'result' && !coach ? '0' : '—'} placeholderTextColor={D.unit}
            style={{ flex: 1, minWidth: 0, fontFamily: F.h, fontSize: 15, color: m.role === 'result' ? D.green : D.text, paddingVertical: 0, outlineStyle: 'none' } as object} />
        ) : (
          <Text style={{ flex: 1, fontFamily: F.h, fontSize: 15, color: empty ? D.unit : D.text }}>{empty ? (m.role === 'result' ? '0' : '—') : t}</Text>
        )}
        <Text style={{ fontFamily: F.r, fontSize: 12, color: D.unit }}>{m.unit}</Text>
      </View>
      {goal != null && !coach && <Text style={{ fontFamily: F.r, fontSize: 12, color: D.mute, marginTop: 2 }}>hedef {show(goal)} {m.unit}</Text>}
    </View>
  );
}

// Yazı kadar uzayıp kısalan çok satırlı alan (web'de varsayılan 2 satırlık boşluk kalmasın)
function AutoText({ value, onChangeText, onBlur, maxLength, min, label, placeholder, style }: {
  value: string; onChangeText: (t: string) => void; onBlur: () => void; maxLength: number; min: number; label: string; placeholder: string; style: object;
}) {
  const [h, setH] = useState(min);
  useEffect(() => { if (!value) setH(min); }, [value, min]);
  return (
    <TextInput value={value} onChangeText={onChangeText} onBlur={onBlur} multiline maxLength={maxLength} accessibilityLabel={label}
      placeholder={placeholder} placeholderTextColor={D.unit} rows={1} scrollEnabled={false}
      onContentSizeChange={(e) => setH(Math.max(min, Math.ceil(e.nativeEvent.contentSize.height)))}
      style={[style, { height: h, overflow: 'hidden' }]} />
  );
}

// ——— Küçük paneller ———
function MenuItem({ t, on, bad }: { t: string; on: () => void; bad?: boolean }) {
  return (
    <Pressable onPress={on} accessibilityRole="menuitem" style={({ pressed }) => ({ paddingHorizontal: 14, paddingVertical: 10, backgroundColor: pressed ? D.row : 'transparent' })}>
      <Text style={{ fontFamily: F.s, fontSize: 14, color: bad ? D.bad : D.text }}>{t}</Text>
    </Pressable>
  );
}
function DarkBtn({ t, on, bad, primary, disabled }: { t: string; on: () => void; bad?: boolean; primary?: boolean; disabled?: boolean }) {
  return (
    <Pressable onPress={on} disabled={disabled} accessibilityRole="button"
      style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, backgroundColor: disabled ? D.line : primary ? D.green : bad ? 'rgba(240,138,138,0.15)' : D.row, borderWidth: 1, borderColor: primary && !disabled ? D.green : D.line }}>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: disabled ? D.text2 : primary ? C.black : bad ? D.bad : D.text }}>{t}</Text>
    </Pressable>
  );
}
function DarkInput(p: { label: string; value: string; onChange: (t: string) => void; placeholder?: string; numeric?: boolean; w?: number }) {
  return (
    <View style={{ gap: 4, width: p.w, flexGrow: p.w ? 0 : 1 }}>
      <Text style={{ fontFamily: F.s, fontSize: 12, color: D.mute }}>{p.label}</Text>
      <TextInput value={p.value} onChangeText={p.onChange} placeholder={p.placeholder} placeholderTextColor={D.unit} accessibilityLabel={p.label}
        keyboardType={p.numeric ? 'number-pad' : 'default'}
        style={{ height: 42, borderRadius: 10, borderWidth: 1, borderColor: D.line, backgroundColor: D.input, paddingHorizontal: 12, fontFamily: F.s, fontSize: 15, color: D.text }} />
    </View>
  );
}
const Panel = ({ children }: { children: ReactNode }) => (
  <View style={{ backgroundColor: D.surface, borderRadius: 10, padding: 12, gap: 10, borderWidth: 1, borderColor: D.line }}>{children}</View>
);

function EditPanel({ s, onSave, onClose }: { s: TSession; onSave: (title: string, day: string) => void; onClose: () => void }) {
  const [title, setTitle] = useState(s.title);
  const [day, setDay] = useState(trDate(s.day));
  const [e, setE] = useState('');
  return (
    <Panel>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        <DarkInput label="Seans adı" value={title} onChange={setTitle} />
        <DarkInput label="Tarih" value={day} onChange={setDay} placeholder="GG.AA.YYYY" w={130} />
      </View>
      {e ? <Text style={{ fontFamily: F.s, fontSize: 13, color: D.bad }}>{e}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <DarkBtn t="Kaydet" primary on={() => { const d = parseTr(day); if (!title.trim()) return setE('Ad boş olamaz.'); if (!d) return setE('Tarihi GG.AA.YYYY yaz.'); onSave(title.trim().slice(0, 80), d); }} />
        <DarkBtn t="Vazgeç" on={onClose} />
      </View>
    </Panel>
  );
}

function FinishPanel({ s, later, onSave, onClose }: { s: TSession; later: boolean; onSave: (rpe: number | null, min: number | null, undo?: boolean) => void; onClose: () => void }) {
  const [rpe, setRpe] = useState<number | null>(s.rpe);
  const [min, setMin] = useState(s.minutes ? String(s.minutes) : '');
  return (
    <Panel>
      {later ? <Text style={{ fontFamily: F.b, fontSize: 14, color: D.text }}>Zorluğunu yarım saat sonra ana sayfanda soracağız; o zaman verdiğin cevap daha doğru olur.</Text> : <>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: D.text }}>Seans ne kadar zordu? (RPE 1–10)</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((k) => (
          <Pressable key={k} onPress={() => setRpe(k)} accessibilityRole="button" aria-selected={rpe === k}
            style={{ width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: rpe === k ? D.green : D.row, borderWidth: 1, borderColor: rpe === k ? D.green : D.line }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: rpe === k ? C.black : D.text }}>{k}</Text>
          </Pressable>
        ))}
      </View></>}
      <DarkInput label="Süre (dakika)" value={min} onChange={(t) => setMin(t.replace(/[^0-9]/g, '').slice(0, 3))} numeric w={140} placeholder="ör. 75" />
      <Text style={{ fontFamily: F.r, fontSize: 12, color: D.mute }}>Süre × zorluk, antrenman yüküne eklenir (Takip ekranı).</Text>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <DarkBtn t="Kaydet" primary on={() => onSave(rpe, num(min) && num(min)! > 0 ? Math.min(600, num(min)!) : null)} />
        {s.done_at && <DarkBtn t="Tamamlanmadı yap" on={() => onSave(null, null, true)} />}
        <DarkBtn t="Vazgeç" on={onClose} />
      </View>
    </Panel>
  );
}

function BlockPicker({ types, onPick, onClose }: { types: MetricType[]; onPick: (t: MetricType, n: number) => void; onClose: () => void }) {
  const [sel, setSel] = useState<MetricType | null>(null);
  const [n, setN] = useState(4);
  return (
    <Panel>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: D.text }}>Egzersiz tipi</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {types.map((t) => (
          <Pressable key={t.id} onPress={() => setSel(t)} accessibilityRole="button" aria-selected={sel?.id === t.id}
            style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: sel?.id === t.id ? D.green : D.row, borderWidth: 1, borderColor: sel?.id === t.id ? D.green : D.line }}>
            <Text style={{ fontFamily: F.s, fontSize: 13, color: sel?.id === t.id ? C.black : D.text }}>{t.name}</Text>
          </Pressable>
        ))}
      </View>
      {sel && <Text style={{ fontFamily: F.r, fontSize: 13, color: D.mute }}>Sütunlar: {sel.metrics.map((m) => `${m.label}${m.unit ? ` (${m.unit})` : ''}`).join(' · ')}</Text>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: D.text2 }}>Set sayısı</Text>
        {[1, 2, 3, 4, 5, 6, 8].map((k) => (
          <Pressable key={k} onPress={() => setN(k)} accessibilityRole="button" aria-selected={n === k} style={{ width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: n === k ? D.green : D.row }}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: n === k ? C.black : D.text }}>{k}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <DarkBtn t="Ekle" primary disabled={!sel} on={() => sel && onPick(sel, n)} />
        <DarkBtn t="Vazgeç" on={onClose} />
      </View>
    </Panel>
  );
}

function AssignPanel({ s, athletes, onClose }: { s: TSession; athletes: { id: string; name: string }[]; onClose: () => void }) {
  const [sel, setSel] = useState<string[]>([]);
  const [day, setDay] = useState(trDate(s.day));
  const [msg, setMsg] = useState('');
  const [kalan, setKalan] = useState('');
  const [busy, setBusy] = useState(false);
  const others = athletes.filter((a) => a.id !== s.athlete_id);
  const go = async () => {
    const d = parseTr(day);
    if (!d) return setMsg('Tarihi GG.AA.YYYY yaz.');
    setBusy(true); setMsg(''); setKalan('');
    const olmadi: string[] = [];
    for (const id of sel) if ((await createSession(cloneSession(s, id, d, 'antrenor'))).error) olmadi.push(id);
    setBusy(false);
    const n = sel.length - olmadi.length;
    if (n) setMsg(`${n} sporcuya atandı.`);
    if (olmadi.length) setKalan(`${olmadi.map((id) => others.find((a) => a.id === id)?.name).join(', ')}: atanamadı. Yeniden dene.`);
    setSel(olmadi); // atanamayanlar seçili kalır
  };
  return (
    <Panel>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: D.text }}>Bu seansı başka sporculara ata (hedefler kopyalanır, sonuçlar boş)</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {others.map((a) => {
          const on = sel.includes(a.id);
          return (
            <Pressable key={a.id} onPress={() => setSel(on ? sel.filter((x) => x !== a.id) : [...sel, a.id])} accessibilityRole="checkbox" aria-checked={on}
              style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, backgroundColor: on ? D.green : D.row, borderWidth: 1, borderColor: on ? D.green : D.line }}>
              <Text style={{ fontFamily: F.s, fontSize: 13, color: on ? C.black : D.text }}>{a.name}</Text>
            </Pressable>
          );
        })}
      </View>
      <DarkInput label="Tarih" value={day} onChange={setDay} w={140} />
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <DarkBtn t={busy ? 'Atanıyor…' : `Ata (${sel.length})`} primary disabled={!sel.length || busy} on={go} />
        <DarkBtn t="Kapat" on={onClose} />
        {msg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: D.green }}>{msg}</Text> : null}
        {kalan ? <Text style={{ fontFamily: F.s, fontSize: 13, color: D.bad }}>{kalan}</Text> : null}
      </View>
    </Panel>
  );
}

function TemplatePanel({ s, onSaved, onClose }: { s: TSession; onSaved: () => void; onClose: () => void }) {
  const [name, setName] = useState(s.title);
  const [e, setE] = useState('');
  return (
    <Panel>
      <DarkInput label="Şablon adı" value={name} onChange={setName} />
      {e ? <Text style={{ fontFamily: F.s, fontSize: 13, color: D.bad }}>{e}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <DarkBtn t="Kaydet" primary on={async () => { if (!name.trim()) return setE('Ad gir.'); const r = await saveTemplate(s, name.trim().slice(0, 80)); if (r.error) setE('Kaydedilemedi.'); else onSaved(); }} />
        <DarkBtn t="Vazgeç" on={onClose} />
      </View>
    </Panel>
  );
}

export { D as DARK, DarkBtn, DarkInput };
