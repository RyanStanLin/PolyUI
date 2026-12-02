import { useId, useRef, useState, type ReactNode } from 'react';
import { AutoLayoutFlow } from '../AutoLayout/Flow';
import { useActiveIndicator } from '../../hooks/useActiveIndicator';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { cn } from '../../utils/cn';
import { allowsMotion, settledSpringEasing } from '../../utils/spring';
import './Navigation.css';

export interface UnderlineNavItem {
  id: string;
  label: ReactNode;
  className?: string;
}

export interface UnderlineNavProps {
  items: UnderlineNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel?: string;
  className?: string;
  /** Adds an associated tab panel for each item. Panels stay mounted across selections. */
  renderPanel?: (id: string) => ReactNode;
  /** Places the tab strip in layout chrome such as a sticky header. */
  renderNavigation?: (navigation: ReactNode) => ReactNode;
}

export function UnderlineNav({
  items,
  activeId,
  onSelect,
  ariaLabel = 'Sections',
  className,
  renderPanel,
  renderNavigation,
}: UnderlineNavProps) {
  const baseId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef(new Map<string, HTMLDivElement>());
  const animations = useRef<Animation[]>([]);
  const { trackRef, itemRefs, geometry } = useActiveIndicator(activeId);
  const [selection, setSelection] = useState<{
    id: string;
    previous?: string;
    direction?: number;
  }>({ id: activeId });
  if (selection.id !== activeId) {
    const from = items.findIndex((item) => item.id === selection.id);
    const to = items.findIndex((item) => item.id === activeId);
    setSelection({
      id: activeId,
      previous: renderPanel && from >= 0 && to >= 0 ? selection.id : undefined,
      direction: Math.sign(to - from),
    });
  }

  useIsomorphicLayoutEffect(() => {
    const stage = stageRef.current;
    const outgoing = selection.previous ? panelRefs.current.get(selection.previous) : undefined;
    const incoming = panelRefs.current.get(selection.id);
    const outgoingStart = outgoing && getComputedStyle(outgoing).translate;
    const incomingWasMoving = animations.current.some(
      (animation) =>
        animation.effect instanceof KeyframeEffect && animation.effect.target === incoming,
    );
    const incomingStart = incomingWasMoving && incoming && getComputedStyle(incoming).translate;
    const stageHeight = animations.current[2] && stage?.getBoundingClientRect().height;
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
    if (!selection.previous) return;

    const finish = () =>
      setSelection((current) => (current === selection ? { id: current.id } : current));
    if (!stage || !outgoing || !incoming || !allowsMotion(stage)) {
      finish();
      return;
    }

    const rtl = getComputedStyle(stage).direction === 'rtl';
    const distance = (selection.direction ?? 1) * (rtl ? -100 : 100);
    const options = { duration: 380, easing: settledSpringEasing(stage) };
    const enter = incoming.animate(
      [
        { translate: incomingStart && incomingStart !== 'none' ? incomingStart : `${distance}%` },
        { translate: '0%' },
      ],
      { ...options, id: 'polyui-underline-panel-enter' },
    );
    const leave = outgoing.animate(
      [
        { translate: outgoingStart && outgoingStart !== 'none' ? outgoingStart : '0%' },
        { translate: `${-distance}%` },
      ],
      { ...options, id: 'polyui-underline-panel-leave', fill: 'forwards' },
    );
    animations.current = [enter, leave];
    const targetHeight = incoming.getBoundingClientRect().height;
    const startHeight = stageHeight ?? outgoing.getBoundingClientRect().height;
    if (startHeight !== targetHeight) {
      animations.current.push(
        stage.animate([{ height: `${startHeight}px` }, { height: `${targetHeight}px` }], options),
      );
    }
    enter.onfinish = finish;
  }, [selection]);

  useIsomorphicLayoutEffect(
    () => () => {
      animations.current.forEach((animation) => animation.cancel());
    },
    [],
  );

  const focusId = items.some((item) => item.id === activeId) ? activeId : items[0]?.id;
  const navigation = (
    <AutoLayoutFlow
      ref={trackRef}
      role={renderPanel ? 'tablist' : 'navigation'}
      aria-label={ariaLabel}
      className={cn('pk-catnav', className)}
    >
      {items.map((item, index) => {
        const active = item.id === activeId;
        const id = `${baseId}-${item.id}`;
        return (
          <AutoLayoutFlow
            as="button"
            key={item.id}
            ref={(element) => {
              if (element) itemRefs.current[item.id] = element;
              else delete itemRefs.current[item.id];
            }}
            type="button"
            id={renderPanel ? `${id}-tab` : undefined}
            role={renderPanel ? 'tab' : undefined}
            aria-selected={renderPanel ? active : undefined}
            aria-controls={renderPanel ? `${id}-panel` : undefined}
            aria-current={!renderPanel && active ? 'page' : undefined}
            tabIndex={renderPanel ? (item.id === focusId ? 0 : -1) : undefined}
            className={cn('pk-catnav__item', item.className)}
            onClick={() => onSelect(item.id)}
            onKeyDown={
              renderPanel
                ? (event) => {
                    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
                    let target: number;
                    switch (event.key) {
                      case 'Home':
                        target = 0;
                        break;
                      case 'End':
                        target = items.length - 1;
                        break;
                      case 'ArrowRight':
                        target = index + (rtl ? -1 : 1);
                        break;
                      case 'ArrowLeft':
                        target = index + (rtl ? 1 : -1);
                        break;
                      default:
                        return;
                    }
                    event.preventDefault();
                    const next = items[(target + items.length) % items.length].id;
                    itemRefs.current[next]?.focus();
                    onSelect(next);
                  }
                : undefined
            }
          >
            {item.label}
          </AutoLayoutFlow>
        );
      })}
      <span
        className="pk-catnav__glide"
        aria-hidden="true"
        style={{
          ['--pk-cat-x' as string]: `${geometry.x}px`,
          ['--pk-cat-w' as string]: `${geometry.w}px`,
        }}
      />
    </AutoLayoutFlow>
  );

  return (
    <>
      {renderNavigation ? renderNavigation(navigation) : navigation}
      {renderPanel && (
        <div
          className="pk-underline-nav__stage"
          data-sliding={selection.previous ? 'true' : undefined}
          ref={stageRef}
        >
          {items.map(({ id }) => {
            const active = id === activeId;
            const leaving = !active && selection.previous === id;
            return (
              <div
                key={id}
                id={`${baseId}-${id}-panel`}
                ref={(element) => {
                  if (!element) {
                    panelRefs.current.delete(id);
                    return;
                  }
                  panelRefs.current.set(id, element);
                  element.inert = !active;
                }}
                role="tabpanel"
                aria-labelledby={`${baseId}-${id}-tab`}
                aria-hidden={leaving ? true : undefined}
                tabIndex={active ? 0 : -1}
                hidden={!active && !leaving}
                data-leaving={leaving ? 'true' : undefined}
              >
                {renderPanel(id)}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
