import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { cn } from '../../utils/cn';
import { sampleEdgeColor } from './edgeColor';
import './HeroHeading.css';

export interface HeroArtworkLayer {
  src: string;
  /** Coordinates and width in the artwork stage, e.g. '54%' or 'min(25vw, 356px)'. */
  width: string;
  top?: string;
  left?: string;
  right?: string;
  frame?: 'band' | 'stage';
  desktopOnly?: boolean;
}

export interface HeroHeadingProps {
  title: string;
  eyebrow?: ReactNode;
  description?: ReactNode;
  headingLevel?: 1 | 2 | 3;
  /** Hero image displayed in the background and sampled for the surface color. */
  image?: string;
  artwork?: readonly HeroArtworkLayer[];
  /** Optional horizontal texture behind the artwork. */
  texture?: { src: string; size?: string };
  /** Extend the solid band and artwork behind a header above the hero. */
  bleedTop?: number;
  /** Separate source for extracting the edge color of layered artwork. */
  colorSource?: string;
  /** Exact surface color. Overrides image sampling. */
  backgroundColor?: string;
  fallbackColor?: string;
  /** Top edge, in CSS pixels, of a sticky toolbar covering the hero. */
  stickyOffset?: number;
  scrollFade?: boolean;
  animate?: boolean;
  className?: string;
}

const DESKTOP_BREAKPOINT = 1024;
const MAX_FOG_SCROLL = 800;

function AnimatedHeading({ title }: { title: string }) {
  const words = title.trim().split(/\s+/u);
  let letterIndex = 0;
  return (
    <AutoLayoutFlow as="span" className="pk-hero-heading__words" aria-hidden="true">
      {words.map((word, index) => (
        <AutoLayoutFlow as="span" key={index} className="pk-hero-heading__word">
          {Array.from(word, (letter, index) => (
            <span key={index} style={{ animationDelay: `${60 + letterIndex++ * 12.4}ms` }}>
              {letter}
            </span>
          ))}
        </AutoLayoutFlow>
      ))}
    </AutoLayoutFlow>
  );
}

export function HeroHeading({
  title,
  eyebrow,
  description,
  headingLevel = 1,
  image,
  artwork = [],
  texture,
  bleedTop = 0,
  colorSource,
  backgroundColor,
  fallbackColor,
  stickyOffset = 0,
  scrollFade = true,
  animate = true,
  className,
}: HeroHeadingProps) {
  const root = useRef<HTMLElement>(null);
  const source = colorSource ?? image ?? artwork[0]?.src;
  const [sampled, setSampled] = useState<{ source: string; color: string }>();
  useEffect(() => {
    if (!source || backgroundColor) return;
    const sample = new Image();
    sample.crossOrigin = 'anonymous';
    sample.onload = () => {
      const color = sampleEdgeColor(sample);
      if (color) setSampled({ source, color });
    };
    sample.src = source;
    return () => {
      sample.onload = null;
    };
  }, [source, backgroundColor]);

  useEffect(() => {
    const el = root.current;
    if (!el || !scrollFade) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const paint = () => {
      frame = 0;
      const view = el.getBoundingClientRect();
      const scroll = reduceMotion.matches
        ? 0
        : Math.min(MAX_FOG_SCROLL, Math.max(0, stickyOffset - view.top));
      const fadeDistance = window.innerWidth >= DESKTOP_BREAKPOINT ? 180 : 120;
      el.style.setProperty('--pk-hero-fog-y', `${scroll}px`);
      el.style.setProperty(
        '--pk-hero-scroll-opacity',
        String(Math.max(0, 1 - scroll / fadeDistance)),
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', schedule, { capture: true, passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    reduceMotion.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      reduceMotion.removeEventListener('change', schedule);
      el.style.removeProperty('--pk-hero-fog-y');
      el.style.removeProperty('--pk-hero-scroll-opacity');
    };
  }, [scrollFade, stickyOffset]);

  const Heading = `h${headingLevel}` as const;
  const showWords = animate && /^\x20*[\x20-\x7E]+\x20*$/.test(title);
  const renderLayers = (frame: 'band' | 'stage') =>
    artwork
      .filter((layer) => (layer.frame ?? 'band') === frame)
      .map((layer, index) => (
        <img
          key={index}
          src={layer.src}
          alt=""
          className="pk-hero-heading__layer"
          data-desktop-only={layer.desktopOnly || undefined}
          style={{ width: layer.width, top: layer.top, left: layer.left, right: layer.right }}
        />
      ));

  return (
    <section
      ref={root}
      className={cn('pk-hero-heading', className)}
      data-theme="dark"
      data-animated={animate || undefined}
      style={
        {
          '--pk-hero-bleed-top': `${Math.max(0, bleedTop)}px`,
          '--pk-hero-color':
            backgroundColor ??
            (sampled?.source === source ? sampled?.color : undefined) ??
            fallbackColor,
        } as CSSProperties
      }
    >
      <div className="pk-hero-heading__bleed" aria-hidden="true">
        <div className="pk-hero-heading__masked">
          {texture && (
            <div
              className="pk-hero-heading__texture"
              style={{
                backgroundImage: `url(${JSON.stringify(texture.src)})`,
                backgroundSize: texture.size,
              }}
            />
          )}
          {image && <img src={image} alt="" className="pk-hero-heading__image" />}
          {renderLayers('band')}
          {artwork.some((layer) => layer.frame === 'stage') && (
            <div className="pk-hero-heading__stage">{renderLayers('stage')}</div>
          )}
        </div>
      </div>
      <AutoLayoutFlow className="pk-hero-heading__content pk-hero-heading__masked">
        {eyebrow && <div className="pk-hero-heading__eyebrow">{eyebrow}</div>}
        <Heading className="pk-hero-heading__title" aria-label={showWords ? title : undefined}>
          {showWords ? <AnimatedHeading title={title} /> : title}
        </Heading>
        {description && <div className="pk-hero-heading__description">{description}</div>}
      </AutoLayoutFlow>
    </section>
  );
}
