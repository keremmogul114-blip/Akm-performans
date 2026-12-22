// Hareket animasyonları: 3B sporcu ile önceden çizilmiş kısa, sessiz videolar (public/hareket/<ad>.mp4, kapak: .jpg).
// Üretimi: tools/avatar. Anahtar, EXOS listesindeki İngilizce adın birebir aynısıdır.
export const MOVES: Record<string, string> = {
  'Body Weight Squat / Squat (body weight)': 'body-weight-squat',
  'Goblet Squat': 'goblet-squat',
  'Front Squat - BB': 'front-squat-bb',
  'Deadlift - Trap Bar': 'deadlift-trap-bar',
  'RDL - 1 Arm KB': 'rdl-1-arm-kb',
  'Swing - 1 Arm KB': 'swing-1-arm-kb',
  'Bench Press - BB': 'bench-press-bb',
  'Pull-Up': 'pull-up',
  'Bicep Curls': 'bicep-curls',
  'Curl to OH Press - DB': 'curl-to-oh-press-db',
  'Bent Over Row - Staggered Stance DB': 'bent-over-row-staggered-stance-db',
  'Reverse Lunge - Racked KB Ipsilateral': 'reverse-lunge-racked-kb-ipsilateral',
  'Glute Bridge w/ Mini Band': 'glute-bridge-w-mini-band',
  'Glute Bridge Marching': 'glute-bridge-marching',
  'Quadruped Rocking': 'quadruped-rocking',
  'Knee Hug - Alternating in Place': 'knee-hug-alternating-in-place',
  'Pillar March - in Place / Marching (in place)': 'pillar-march-in-place',
  'CM Vertical Jump': 'cm-vertical-jump',
  'CM Horizontal Jump': 'cm-horizontal-jump',
  'Box Jump': 'box-jump',
  'Depth Jump': 'depth-jump',
  'Drop Squat': 'drop-squat',
  'Split Squat Jump - Alternating': 'split-squat-jump-alternating',
  'Tall Pogos - bilateral': 'tall-pogos-bilateral',
  'Acceleration Wall Drills: Single Leg Exchange': 'acceleration-wall-drills-single-leg-exchange',
};
/** Animasyonu olan hareketin dosya adı */
export const moveOf = (name: string | null | undefined): string | null => (name ? MOVES[name] ?? null : null);
