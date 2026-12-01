export interface CornerRadii {
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
}

export interface SmoothCornerOptions {
  width: number;
  height: number;
  radius: number | Partial<CornerRadii>;
  cornerSmoothing?: number;
  inset?: number;
}

interface CornerParams {
  a: number;
  b: number;
  c: number;
  d: number;
  p: number;
  arcSectionLength: number;
  cornerRadius: number;
}

function computeCornerParams(
  rawRadius: number,
  rawSmoothing: number,
  budget: number,
): CornerParams {
  const cornerRadius = Math.max(0, Math.min(rawRadius, budget));
  if (cornerRadius <= 0) {
    return { a: 0, b: 0, c: 0, d: 0, p: 0, arcSectionLength: 0, cornerRadius: 0 };
  }

  let cornerSmoothing = Math.max(0, Math.min(1, rawSmoothing));
  let p = (1 + cornerSmoothing) * cornerRadius;

  if (p > budget) {
    const maxSmoothing = budget / cornerRadius - 1;
    cornerSmoothing = Math.max(0, Math.min(cornerSmoothing, maxSmoothing));
    p = Math.min(p, budget);
  }

  const arcMeasure = 90 * (1 - cornerSmoothing);
  const arcSectionLength = Math.sin(((arcMeasure / 2) * Math.PI) / 180) * cornerRadius * Math.SQRT2;
  const angleAlpha = ((90 - arcMeasure) / 2) * (Math.PI / 180);
  const p3ToP4Distance = cornerRadius * Math.tan(angleAlpha / 2);
  const angleBeta = (45 * cornerSmoothing * Math.PI) / 180;
  const c = p3ToP4Distance * Math.cos(angleBeta);
  const d = c * Math.tan(angleBeta);
  const b = (p - arcSectionLength - c - d) / 3;
  const a = 2 * b;

  return { a, b, c, d, p, arcSectionLength, cornerRadius };
}

function roundNum(val: number): string {
  return Number(val.toFixed(3)).toString();
}

/**
 * Generates an SVG path string matching Apple iOS / Figma continuous smooth corners
 * (default cornerSmoothing = 1 for 100% smooth-curve squircles).
 */
export function getSmoothCornerPath({
  width,
  height,
  radius,
  cornerSmoothing = 1,
  inset = 0,
}: SmoothCornerOptions): string {
  const w = Math.max(0, width - inset * 2);
  const h = Math.max(0, height - inset * 2);
  if (w <= 0 || h <= 0) return '';

  const base =
    typeof radius === 'number'
      ? { topLeft: radius, topRight: radius, bottomRight: radius, bottomLeft: radius }
      : {
          topLeft: radius.topLeft ?? 0,
          topRight: radius.topRight ?? 0,
          bottomRight: radius.bottomRight ?? 0,
          bottomLeft: radius.bottomLeft ?? 0,
        };

  const adj = (r: number) => Math.max(0, r - inset);
  const tlR = adj(base.topLeft);
  const trR = adj(base.topRight);
  const brR = adj(base.bottomRight);
  const blR = adj(base.bottomLeft);

  // Per-corner budget respects adjacent corners along shared edges
  const topBudget = (r1: number, r2: number, edgeLen: number) =>
    r1 + r2 > 0 ? (edgeLen * r1) / (r1 + r2) : edgeLen / 2;

  const tl = computeCornerParams(
    tlR,
    cornerSmoothing,
    Math.min(
      tlR + trR > w ? topBudget(tlR, trR, w) : w / 2,
      tlR + blR > h ? topBudget(tlR, blR, h) : h / 2,
    ),
  );
  const tr = computeCornerParams(
    trR,
    cornerSmoothing,
    Math.min(
      tlR + trR > w ? topBudget(trR, tlR, w) : w / 2,
      trR + brR > h ? topBudget(trR, brR, h) : h / 2,
    ),
  );
  const br = computeCornerParams(
    brR,
    cornerSmoothing,
    Math.min(
      blR + brR > w ? topBudget(brR, blR, w) : w / 2,
      trR + brR > h ? topBudget(brR, trR, h) : h / 2,
    ),
  );
  const bl = computeCornerParams(
    blR,
    cornerSmoothing,
    Math.min(
      blR + brR > w ? topBudget(blR, brR, w) : w / 2,
      tlR + blR > h ? topBudget(blR, tlR, h) : h / 2,
    ),
  );

  const ox = inset;
  const oy = inset;
  const cmds: string[] = [];

  // Start on top edge before top-right corner
  cmds.push(`M ${roundNum(ox + w - tr.p)} ${roundNum(oy)}`);

  // Top-right corner
  if (tr.cornerRadius > 0) {
    cmds.push(
      `C ${roundNum(ox + w - tr.p + tr.a)} ${roundNum(oy)} ${roundNum(ox + w - tr.p + tr.a + tr.b)} ${roundNum(oy)} ${roundNum(ox + w - tr.p + tr.a + tr.b + tr.c)} ${roundNum(oy + tr.d)}`,
      `A ${roundNum(tr.cornerRadius)} ${roundNum(tr.cornerRadius)} 0 0 1 ${roundNum(ox + w - tr.d)} ${roundNum(oy + tr.p - tr.a - tr.b - tr.c)}`,
      `C ${roundNum(ox + w)} ${roundNum(oy + tr.p - tr.a - tr.b)} ${roundNum(ox + w)} ${roundNum(oy + tr.p - tr.a)} ${roundNum(ox + w)} ${roundNum(oy + tr.p)}`,
    );
  } else {
    cmds.push(`L ${roundNum(ox + w)} ${roundNum(oy)}`);
  }

  // Right edge -> Bottom-right corner
  cmds.push(`L ${roundNum(ox + w)} ${roundNum(oy + h - br.p)}`);
  if (br.cornerRadius > 0) {
    cmds.push(
      `C ${roundNum(ox + w)} ${roundNum(oy + h - br.p + br.a)} ${roundNum(ox + w)} ${roundNum(oy + h - br.p + br.a + br.b)} ${roundNum(ox + w - br.d)} ${roundNum(oy + h - br.p + br.a + br.b + br.c)}`,
      `A ${roundNum(br.cornerRadius)} ${roundNum(br.cornerRadius)} 0 0 1 ${roundNum(ox + w - br.p + br.a + br.b + br.c)} ${roundNum(oy + h - br.d)}`,
      `C ${roundNum(ox + w - br.p + br.a + br.b)} ${roundNum(oy + h)} ${roundNum(ox + w - br.p + br.a)} ${roundNum(oy + h)} ${roundNum(ox + w - br.p)} ${roundNum(oy + h)}`,
    );
  } else {
    cmds.push(`L ${roundNum(ox + w)} ${roundNum(oy + h)}`);
  }

  // Bottom edge -> Bottom-left corner
  cmds.push(`L ${roundNum(ox + bl.p)} ${roundNum(oy + h)}`);
  if (bl.cornerRadius > 0) {
    cmds.push(
      `C ${roundNum(ox + bl.p - bl.a)} ${roundNum(oy + h)} ${roundNum(ox + bl.p - bl.a - bl.b)} ${roundNum(oy + h)} ${roundNum(ox + bl.p - bl.a - bl.b - bl.c)} ${roundNum(oy + h - bl.d)}`,
      `A ${roundNum(bl.cornerRadius)} ${roundNum(bl.cornerRadius)} 0 0 1 ${roundNum(ox + bl.d)} ${roundNum(oy + h - bl.p + bl.a + bl.b + bl.c)}`,
      `C ${roundNum(ox)} ${roundNum(oy + h - bl.p + bl.a + bl.b)} ${roundNum(ox)} ${roundNum(oy + h - bl.p + bl.a)} ${roundNum(ox)} ${roundNum(oy + h - bl.p)}`,
    );
  } else {
    cmds.push(`L ${roundNum(ox)} ${roundNum(oy + h)}`);
  }

  // Left edge -> Top-left corner
  cmds.push(`L ${roundNum(ox)} ${roundNum(oy + tl.p)}`);
  if (tl.cornerRadius > 0) {
    cmds.push(
      `C ${roundNum(ox)} ${roundNum(oy + tl.p - tl.a)} ${roundNum(ox)} ${roundNum(oy + tl.p - tl.a - tl.b)} ${roundNum(ox + tl.d)} ${roundNum(oy + tl.p - tl.a - tl.b - tl.c)}`,
      `A ${roundNum(tl.cornerRadius)} ${roundNum(tl.cornerRadius)} 0 0 1 ${roundNum(ox + tl.p - tl.a - tl.b - tl.c)} ${roundNum(oy + tl.d)}`,
      `C ${roundNum(ox + tl.p - tl.a - tl.b)} ${roundNum(oy)} ${roundNum(ox + tl.p - tl.a)} ${roundNum(oy)} ${roundNum(ox + tl.p)} ${roundNum(oy)}`,
    );
  } else {
    cmds.push(`L ${roundNum(ox)} ${roundNum(oy)}`);
  }

  cmds.push('Z');
  return cmds.join(' ');
}

export function readComputedCornerRadii(el: HTMLElement): CornerRadii {
  const cs = getComputedStyle(el);
  return {
    topLeft: parseFloat(cs.borderTopLeftRadius) || 0,
    topRight: parseFloat(cs.borderTopRightRadius) || 0,
    bottomRight: parseFloat(cs.borderBottomRightRadius) || 0,
    bottomLeft: parseFloat(cs.borderBottomLeftRadius) || 0,
  };
}

export function readComputedCornerSmoothing(el: HTMLElement, fallback = 1): number {
  const raw = getComputedStyle(el).getPropertyValue('--pk-corner-smoothing').trim();
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}
