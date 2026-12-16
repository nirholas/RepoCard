/**
 * The color people would name if asked what color an image is: the strongest
 * saturated hue, ignoring white, black, gray and transparent pixels.
 * `pixels` is RGBA. Returns null for images without a clear color.
 */
export function dominantColor(pixels: Uint8Array): string | null {
  const BUCKETS = 24;
  const weight = new Float64Array(BUCKETS);
  const sum = Array.from({ length: BUCKETS }, () => [0, 0, 0]);
  let opaque = 0;
  let total = 0;
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const [r, g, b, a] = [pixels[i]!, pixels[i + 1]!, pixels[i + 2]!, pixels[i + 3]!];
    if (a < 200) continue;
    opaque++;
    const max = Math.max(r, g, b);
    const chroma = max - Math.min(r, g, b);
    if (chroma < 48 || max < 64) continue;
    const hue = max === r ? ((g - b) / chroma + 6) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
    const k = Math.floor((hue / 6) * BUCKETS) % BUCKETS;
    const w = chroma / 255;
    weight[k]! += w;
    total += w;
    sum[k]![0]! += r * w;
    sum[k]![1]! += g * w;
    sum[k]![2]! += b * w;
  }
  // Less than 3% of clearly colored pixels is an accent or noise, not the brand color.
  if (!opaque || total / opaque < 0.03) return null;
  const best = weight.indexOf(Math.max(...weight));
  const hex = sum[best]!.map((c) => Math.round(c / weight[best]!).toString(16).padStart(2, '0'));
  return `#${hex.join('')}`;
}
