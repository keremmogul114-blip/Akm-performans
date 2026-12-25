// Sunucu bir istekte en çok 1000 satır verir: uzun tablolar parça parça okunur.
const PAGE = 1000;
type Page = { data: unknown[] | null; error: { message: string } | null };
/** Bütün satırlar. Bir parça bile okunamazsa hata verir: eksik liste tam sanılmasın. Sorguda sabit sıra (order) olmalı. */
export async function readAll<T = unknown>(page: (from: number, to: number) => PromiseLike<Page>): Promise<T[]> {
  const out: T[] = [];
  for (;;) {
    const { data, error } = await page(out.length, out.length + PAGE - 1);
    if (error || !data) throw new Error(error?.message ?? 'okunamadı');
    out.push(...(data as T[]));
    if (data.length < PAGE) return out;
  }
}
