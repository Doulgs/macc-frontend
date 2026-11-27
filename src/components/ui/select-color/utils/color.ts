export function normalizeHex(value: string) {
  const clean = value.trim().replace(/^#/, '');
  return /^[0-9a-f]{6}$/i.test(clean) ? '#' + clean.toLowerCase() : undefined;
}
export function hexToRgb(hex: string): [number, number, number] {
  const safe = normalizeHex(hex) || '#1283e2';
  return [
    parseInt(safe.slice(1, 3), 16),
    parseInt(safe.slice(3, 5), 16),
    parseInt(safe.slice(5, 7), 16),
  ];
}
export function rgbToHex(r: number, g: number, b: number) {
  return (
    '#' +
    [r, g, b]
      .map((value) =>
        Math.round(Math.max(0, Math.min(255, value)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
export function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s)),
    val = Math.max(0, Math.min(1, v));
  const c = val * sat,
    x = c * (1 - Math.abs(((hue / 60) % 2) - 1)),
    m = val - c;
  const rgb =
    hue < 60
      ? [c, x, 0]
      : hue < 120
        ? [x, c, 0]
        : hue < 180
          ? [0, c, x]
          : hue < 240
            ? [0, x, c]
            : hue < 300
              ? [x, 0, c]
              : [c, 0, x];
  return rgb.map((channel) => Math.round((channel + m) * 255)) as [number, number, number];
}
export function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const [red, green, blue] = [r, g, b].map((channel) => channel / 255);
  const max = Math.max(red, green, blue),
    min = Math.min(red, green, blue),
    delta = max - min;
  let h = 0;
  if (delta)
    h =
      max === red
        ? 60 * (((green - blue) / delta) % 6)
        : max === green
          ? 60 * ((blue - red) / delta + 2)
          : 60 * ((red - green) / delta + 4);
  return [(h + 360) % 360, max ? delta / max : 0, max];
}
