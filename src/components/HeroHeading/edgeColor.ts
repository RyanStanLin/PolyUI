/** Sample opaque pixels along the perimeter and return the dominant color bucket's mean. */
export function sampleEdgeColor(image: HTMLImageElement): string | undefined {
  const canvas = document.createElement('canvas');
  const size = 48;
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return;
  try {
    context.drawImage(image, 0, 0, size, size);
    const { data } = context.getImageData(0, 0, size, size);
    const colors = new Map<number, { count: number; red: number; green: number; blue: number }>();
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (Math.min(x, y, size - x - 1, size - y - 1) >= 4) continue;
        const index = (y * size + x) * 4;
        if (data[index + 3] < 224) continue;
        const [red, green, blue] = data.subarray(index, index + 3);
        const key = ((red >> 4) << 8) + ((green >> 4) << 4) + (blue >> 4);
        const bin = colors.get(key) ?? { count: 0, red: 0, green: 0, blue: 0 };
        bin.count++;
        bin.red += red;
        bin.green += green;
        bin.blue += blue;
        colors.set(key, bin);
      }
    }
    const dominant = [...colors.values()].sort((a, b) => b.count - a.count)[0];
    if (!dominant) return;
    const channels = [dominant.red, dominant.green, dominant.blue].map((value) =>
      Math.round(value / dominant.count),
    );
    return `rgb(${channels.join(' ')})`;
  } catch {
    // Images served without CORS can still be rendered. The fallback surface remains visible.
    return;
  }
}
