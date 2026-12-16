// CMJ kamera ölçümü (web): video cihazda açılır, kalkış ve iniş kareleri işaretlenir, havada kalma süresinden yükseklik hesaplanır.
// Video hiçbir yere yüklenmez.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { Btn, Chip, Row, Sub } from '@/components/ui';
import { heightFromFlight } from '@/data/fatigue';
import { C, dec, F } from '@/theme';

export type CmjResult = { height_cm: number; flight_ms: number; fps: number };
const FPS = [30, 60, 120, 240];

function snapFps(x: number) {
  const all = [24, 25, 30, 48, 50, 60, 90, 120, 240];
  return all.reduce((b, v) => (Math.abs(v - x) < Math.abs(b - x) ? v : b), 30);
}

export function CmjCamera({ onResult, busy }: { onResult: (r: CmjResult) => Promise<void> | void; busy?: boolean }) {
  const vid = useRef<HTMLVideoElement | null>(null);
  const camIn = useRef<HTMLInputElement | null>(null);
  const galIn = useRef<HTMLInputElement | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [fps, setFps] = useState(30);
  const [auto, setAuto] = useState<number | null>(null);
  const [dur, setDur] = useState(0);
  const [k, setK] = useState(0);
  const [k0, setK0] = useState<number | null>(null);
  const [k1, setK1] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);

  const frames = Math.max(1, Math.floor(dur * fps));
  const seek = (n: number) => {
    const v = vid.current; if (!v) return;
    const c = Math.min(frames - 1, Math.max(0, n));
    v.pause(); setPlaying(false);
    v.currentTime = (c + 0.5) / fps; // karenin ortası: doğru kare görünür
    setK(c);
  };

  const pick = (f?: File | null) => {
    if (!f) return;
    if (src) URL.revokeObjectURL(src);
    setSrc(URL.createObjectURL(f)); setK0(null); setK1(null); setK(0); setAuto(null);
  };

  // Kare hızını oynatarak ölç (requestVideoFrameCallback olan tarayıcılarda)
  const onMeta = async () => {
    const v = vid.current; if (!v) return;
    setDur(v.duration || 0);
    type RVFC = (cb: (now: number, m: { mediaTime: number }) => void) => number;
    const rvfc = (v as unknown as { requestVideoFrameCallback?: RVFC }).requestVideoFrameCallback?.bind(v);
    if (!rvfc) return;
    const times: number[] = [];
    const tick = (_: number, m: { mediaTime: number }) => { times.push(m.mediaTime); if (times.length < 14) rvfc(tick); };
    rvfc(tick);
    v.muted = true;
    try { await v.play(); } catch { return; }
    await new Promise((r) => setTimeout(r, 700));
    v.pause(); v.currentTime = 0.5 / fps;
    const d = times.slice(1).map((t, i) => t - times[i]).filter((x) => x > 0).sort((a, b) => a - b);
    if (d.length >= 4) { const f = snapFps(1 / d[Math.floor(d.length / 2)]); setAuto(f); setFps(f); }
  };

  const togglePlay = async () => {
    const v = vid.current; if (!v) return;
    if (playing) { v.pause(); setPlaying(false); setK(Math.floor(v.currentTime * fps)); return; }
    v.playbackRate = 0.25; v.muted = true;
    try { await v.play(); setPlaying(true); } catch { /* oynatılamadı */ }
  };

  const flight = k0 != null && k1 != null ? (k1 - k0) / fps : null;
  const ok = flight != null && flight >= 0.2 && flight <= 0.9;
  const h = ok ? heightFromFlight(flight!) : null;

  const save = async () => {
    if (!ok || h == null) return;
    await onResult({ height_cm: Math.round(h * 10) / 10, flight_ms: Math.round(flight! * 1000), fps });
    setK0(null); setK1(null);
  };

  return (
    <View style={{ gap: 10 }}>
      <input ref={camIn} type="file" accept="video/*" capture="environment" style={{ display: 'none' }} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      <input ref={galIn} type="file" accept="video/*" style={{ display: 'none' }} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={src ? 'Yeni video çek' : 'Kamerayla çek'} onPress={() => camIn.current?.click()} />
        <Btn title="Galeriden seç (ağır çekim)" kind="ghost" onPress={() => galIn.current?.click()} />
      </Row>

      {src && (
        <>
          <View style={{ backgroundColor: '#000', borderRadius: 12, overflow: 'hidden', alignItems: 'center' }}>
            <video ref={vid} src={src} playsInline muted preload="auto" onLoadedMetadata={onMeta}
              onPause={() => { setPlaying(false); if (vid.current) setK(Math.floor(vid.current.currentTime * fps)); }}
              style={{ width: '100%', maxHeight: '55vh', objectFit: 'contain', display: 'block' }} />
          </View>
          <input type="range" min={0} max={frames - 1} value={k} aria-label="Video karesi"
            onChange={(e) => seek(Number(e.target.value))} style={{ width: '100%', accentColor: C.green }} />
          <Row style={{ flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
            <Chip text="−10" on={false} onPress={() => seek(k - 10)} />
            <Chip text="◀ 1 kare" on={false} onPress={() => seek(k - 1)} />
            <Chip text={playing ? '❚❚ Durdur' : '▶ Yavaş oynat'} on={playing} onPress={togglePlay} />
            <Chip text="1 kare ▶" on={false} onPress={() => seek(k + 1)} />
            <Chip text="+10" on={false} onPress={() => seek(k + 10)} />
          </Row>
          <Sub style={{ textAlign: 'center' }}>Kare {k + 1} / {frames} · {dec((k + 0.5) / fps, 2)} sn</Sub>

          <Row style={{ flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Kare hızı{auto ? ` (otomatik: ${auto})` : ''}:</Text>
            {FPS.map((f) => <Chip key={f} text={`${f} fps`} on={fps === f} onPress={() => { setFps(f); setK0(null); setK1(null); }} />)}
          </Row>

          <Row style={{ flexWrap: 'wrap' }}>
            <Btn title={k0 != null ? `Kalkış: kare ${k0 + 1} ✓` : '1) Kalkış karesi'} kind={k0 != null ? 'ghost' : 'primary'} onPress={() => setK0(k)} />
            <Btn title={k1 != null ? `İniş: kare ${k1 + 1} ✓` : '2) İniş karesi'} kind={k1 != null ? 'ghost' : 'primary'} onPress={() => setK1(k)} disabled={k0 == null} />
          </Row>
          <Sub>Kalkış: iki ayağın da yerden kesildiği ilk kare. İniş: ayağın yere ilk değdiği kare.</Sub>

          {flight != null && (
            <View style={{ backgroundColor: ok ? C.greenLight : '#FDECEC', borderRadius: 12, padding: 12, gap: 4 }}>
              {ok ? (
                <>
                  <Text style={{ fontFamily: F.hBlack, fontSize: 28, color: C.greenDark }}>{dec(h!, 1)} cm</Text>
                  <Sub>Havada kalma {Math.round(flight * 1000)} ms · {fps} fps</Sub>
                  <Btn title={busy ? 'Kaydediliyor…' : 'Bu sıçramayı kaydet'} onPress={save} disabled={busy} />
                </>
              ) : (
                <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>
                  Havada kalma {Math.round(flight * 1000)} ms: olası değil. Kareleri ya da kare hızını kontrol et.
                </Text>
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}
