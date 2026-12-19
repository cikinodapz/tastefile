export function isValidHex(hex: string): boolean {
  const cleaned = hex.trim().replace(/^#/, "");
  return /^[0-9a-fA-F]{3}$/.test(cleaned) || /^[0-9a-fA-F]{6}$/.test(cleaned);
}

export function normalizeHex(hex: string): string {
  const cleaned = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      "#" +
      cleaned
        .split("")
        .map((ch) => ch + ch)
        .join("")
        .toLowerCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return "#111110";
}

export function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex).slice(1);
  return [
    parseInt(norm.slice(0, 2), 16),
    parseInt(norm.slice(2, 4), 16),
    parseInt(norm.slice(4, 6), 16),
  ];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function wcagGrade(ratio: number): "AAA" | "AA" | "LOW" {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  return "LOW";
}

export function hexToApproxOklch(hex: string): string {
  const [r8, g8, b8] = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const r = toLinear(r8);
  const g = toLinear(g8);
  const b = toLinear(b8);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bVal = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.sqrt(a * a + bVal * bVal);
  let H = (Math.atan2(bVal, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return `oklch(${(L * 100).toFixed(1)}% ${C.toFixed(3)} ${C < 0.002 ? 0 : Math.round(H)})`;
}

export function pickReadableInk(backgroundHex: string): string {
  const darkInk = "#111110";
  const lightInk = "#f6f5f0";
  return contrastRatio(darkInk, backgroundHex) >= contrastRatio(lightInk, backgroundHex)
    ? darkInk
    : lightInk;
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

function rgbToHsl(r8: number, g8: number, b8: number): [number, number, number] {
  const r = r8 / 255;
  const g = g8 / 255;
  const b = b8 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (max === min) {
    return [0, 0, l];
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) {
    h = (g - b) / d + (g < b ? 6 : 0);
  } else if (max === g) {
    h = (b - r) / d + 2;
  } else {
    h = (r - g) / d + 4;
  }
  return [(h / 6) * 360, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    [r, g, b] = [c, x, 0];
  } else if (hue < 120) {
    [r, g, b] = [x, c, 0];
  } else if (hue < 180) {
    [r, g, b] = [0, c, x];
  } else if (hue < 240) {
    [r, g, b] = [0, x, c];
  } else if (hue < 300) {
    [r, g, b] = [x, 0, c];
  } else {
    [r, g, b] = [c, 0, x];
  }

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function suggestAccessibleAccent(
  hex: string,
  bgHex: string,
  minRatio = 4.5
): string {
  const normAccent = normalizeHex(hex);
  const normBg = normalizeHex(bgHex);
  if (contrastRatio(normAccent, normBg) >= minRatio) {
    return normAccent;
  }

  const [r, g, b] = hexToRgb(normAccent);
  const [h, s, l] = rgbToHsl(r, g, b);
  const bgLum = relativeLuminance(normBg);
  const accentLum = relativeLuminance(normAccent);
  const shouldLighten =
    contrastRatio("#ffffff", normBg) > contrastRatio("#000000", normBg);

  if (shouldLighten) {
    let lo = l;
    if (accentLum < bgLum) {
      let a = 0;
      let z = 1;
      for (let i = 0; i < 18; i++) {
        const mid = (a + z) / 2;
        if (relativeLuminance(hslToHex(h, s, mid)) < bgLum) {
          a = mid;
        } else {
          z = mid;
        }
      }
      lo = z;
    }
    let hi = 1;
    let best = "#ffffff";
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      const candidate = hslToHex(h, s, mid);
      if (contrastRatio(candidate, normBg) >= minRatio) {
        best = candidate;
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return best;
  }

  let hi = l;
  if (accentLum > bgLum) {
    let a = 0;
    let z = 1;
    for (let i = 0; i < 18; i++) {
      const mid = (a + z) / 2;
      if (relativeLuminance(hslToHex(h, s, mid)) > bgLum) {
        z = mid;
      } else {
        a = mid;
      }
    }
    hi = a;
  }
  let lo = 0;
  let best = "#000000";
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    const candidate = hslToHex(h, s, mid);
    if (contrastRatio(candidate, normBg) >= minRatio) {
      best = candidate;
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return best;
}
