export type PolyTheme = 'light' | 'dark' | 'system';

export type OddsFormat = 'percentage' | 'price' | 'decimal';

export type RadiusToken =
  'no' | '5xs' | '4xs' | '3xs' | '2xs' | 'xs' | 'sm' | 'sm-h' | 'md' | 'lg' | 'xl' | '2xl' | 'max';

export type TypographyVariant =
  | 'display-4-condensed'
  | 'heading-1-condensed'
  | 'heading-2-condensed'
  | 'heading-3-condensed'
  | 'heading-2-strong'
  | 'heading-3-strong'
  | 'body-1-strong'
  | 'body-2-strong'
  | 'body-3-regular'
  | 'body-3-strong'
  | 'body-4-regular'
  | 'body-4-strong'
  | 'caption-1-condensed'
  | 'caption-1-regular'
  | 'caption-2-regular';

export type SpaceToken =
  | '0'
  | 'px'
  | '0-5'
  | '1'
  | '1-5'
  | '2'
  | '2-5'
  | '3'
  | '3-5'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | '11'
  | '12'
  | '14'
  | '15'
  | '16'
  | '18'
  | '20'
  | '24';

export type ShadowToken =
  'none' | 'flat' | 'minimal-soft' | 'minimal' | 'middle' | 'strong' | 'dialog';

export const RADIUS_VAR_MAP: Record<RadiusToken, string> = {
  no: 'var(--pk-radius-no)',
  '5xs': 'var(--pk-radius-5xs)',
  '4xs': 'var(--pk-radius-4xs)',
  '3xs': 'var(--pk-radius-3xs)',
  '2xs': 'var(--pk-radius-2xs)',
  xs: 'var(--pk-radius-xs)',
  sm: 'var(--pk-radius-sm)',
  'sm-h': 'var(--pk-radius-sm-h)',
  md: 'var(--pk-radius-md)',
  lg: 'var(--pk-radius-lg)',
  xl: 'var(--pk-radius-xl)',
  '2xl': 'var(--pk-radius-2xl)',
  max: 'var(--pk-radius-max)',
};

export const SPACE_VAR_MAP: Record<SpaceToken, string> = {
  '0': 'var(--pk-space-0)',
  px: 'var(--pk-space-px)',
  '0-5': 'var(--pk-space-0-5)',
  '1': 'var(--pk-space-1)',
  '1-5': 'var(--pk-space-1-5)',
  '2': 'var(--pk-space-2)',
  '2-5': 'var(--pk-space-2-5)',
  '3': 'var(--pk-space-3)',
  '3-5': 'var(--pk-space-3-5)',
  '4': 'var(--pk-space-4)',
  '5': 'var(--pk-space-5)',
  '6': 'var(--pk-space-6)',
  '7': 'var(--pk-space-7)',
  '8': 'var(--pk-space-8)',
  '9': 'var(--pk-space-9)',
  '10': 'var(--pk-space-10)',
  '11': 'var(--pk-space-11)',
  '12': 'var(--pk-space-12)',
  '14': 'var(--pk-space-14)',
  '15': 'var(--pk-space-15)',
  '16': 'var(--pk-space-16)',
  '18': 'var(--pk-space-18)',
  '20': 'var(--pk-space-20)',
  '24': 'var(--pk-space-24)',
};

export const SHADOW_VAR_MAP: Record<Exclude<ShadowToken, 'none'>, string> = {
  flat: 'var(--pk-shadow-flat)',
  'minimal-soft': 'var(--pk-shadow-minimal-soft)',
  minimal: 'var(--pk-shadow-minimal)',
  middle: 'var(--pk-shadow-middle)',
  strong: 'var(--pk-shadow-strong)',
  dialog: 'var(--pk-shadow-dialog)',
};

/** Ambient shadow layers without the 1px CSS outline ring (used when SmoothSurface draws the 100% squircle border). */
export const SHADOW_DROP_VAR_MAP: Record<Exclude<ShadowToken, 'none'>, string> = {
  flat: 'none',
  'minimal-soft': 'var(--pk-shadow-minimal-soft-drop)',
  minimal: 'var(--pk-shadow-minimal-drop)',
  middle: 'var(--pk-shadow-middle-drop)',
  strong: 'var(--pk-shadow-strong-drop)',
  dialog: 'var(--pk-shadow-dialog-drop)',
};

/** Ambient filters applied to the actual continuous contour, never its bounding box. */
export const SHADOW_FILTER_VAR_MAP: Record<Exclude<ShadowToken, 'none'>, string> = {
  flat: 'none',
  'minimal-soft': 'var(--pk-shadow-filter-minimal-soft)',
  minimal: 'var(--pk-shadow-filter-minimal)',
  middle: 'var(--pk-shadow-filter-middle)',
  strong: 'var(--pk-shadow-filter-strong)',
  dialog: 'var(--pk-shadow-filter-dialog)',
};

export const SHADOW_OUTLINE_VAR_MAP: Record<Exclude<ShadowToken, 'none'>, string> = {
  flat: 'var(--pk-color-border)',
  'minimal-soft': 'var(--pk-color-border-light)',
  minimal: 'color-mix(in srgb, var(--pk-color-content-primary-solid) 8%, transparent)',
  middle: 'color-mix(in srgb, var(--pk-color-content-primary-solid) 10%, transparent)',
  strong: 'var(--pk-color-border-light)',
  dialog: 'var(--pk-color-border-light)',
};
