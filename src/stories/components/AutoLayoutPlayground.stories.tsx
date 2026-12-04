import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AutoLayout, Button, type AutoLayoutAutoSpacing, type AutoLayoutProps } from '../../index';
import { AutoLayoutFlow } from '../../components/AutoLayout/Flow';

const frameStyle = {
  background: 'var(--pk-color-canvas-inset)',
  outline: '1px solid var(--pk-color-border)',
};
const tileStyle = {
  background: 'var(--pk-color-elevated)',
  boxShadow: 'inset 0 0 0 1px var(--pk-color-border)',
};

interface PlaygroundArgs {
  direction: 'horizontal' | 'vertical' | 'grid';
  width: number;
  height: number;
  widthMode: 'fixed' | 'hug';
  heightMode: 'fixed' | 'hug';
  padding: number;
  gap: number;
  crossGap: number;
  automaticGap: boolean;
  automaticCrossGap: boolean;
  autoSpacing: AutoLayoutAutoSpacing;
  wrap: boolean;
  horizontalAlignment: NonNullable<AutoLayoutProps['horizontalAlignment']>;
  verticalAlignment: NonNullable<AutoLayoutProps['verticalAlignment']>;
  clipContent: boolean;
  overflowAlpha: boolean;
  scrollSnapping: boolean;
  autoScrollToEdge: boolean;
  withoutAnimation: boolean;
  firstOnTop: boolean;
  fillItems: boolean;
}

const meta = {
  title: 'Playgrounds & Docs/AutoLayout',
  decorators: [
    (Story) => (
      <AutoLayoutFlow display="block" className="pk-story-fixed-preview">
        <Story />
      </AutoLayoutFlow>
    ),
  ],
  tags: ['autodocs'],
  args: {
    direction: 'horizontal',
    width: 360,
    height: 160,
    widthMode: 'fixed',
    heightMode: 'fixed',
    padding: 12,
    gap: 8,
    crossGap: 8,
    automaticGap: false,
    automaticCrossGap: false,
    autoSpacing: 'between',
    wrap: false,
    horizontalAlignment: 'leading',
    verticalAlignment: 'top',
    clipContent: false,
    overflowAlpha: true,
    scrollSnapping: false,
    autoScrollToEdge: false,
    withoutAnimation: false,
    firstOnTop: false,
    fillItems: true,
  },
  argTypes: {
    direction: { control: 'radio', options: ['horizontal', 'vertical', 'grid'] },
    widthMode: { control: 'radio', options: ['fixed', 'hug'] },
    heightMode: { control: 'radio', options: ['fixed', 'hug'] },
    autoSpacing: { control: 'radio', options: ['between', 'around', 'evenly'] },
    horizontalAlignment: { control: 'radio', options: ['leading', 'center', 'trailing'] },
    verticalAlignment: { control: 'radio', options: ['top', 'center', 'bottom'] },
  },
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: StoryObj<PlaygroundArgs> = {
  render: ({
    direction,
    width,
    height,
    widthMode,
    heightMode,
    automaticGap,
    automaticCrossGap,
    gap,
    crossGap,
    wrap,
    autoSpacing,
    firstOnTop,
    fillItems,
    scrollSnapping,
    autoScrollToEdge,
    ...args
  }) => {
    const flow: AutoLayoutProps =
      direction === 'grid'
        ? { direction, columns: [80, 'fill', 'fill'], gap }
        : {
            direction,
            gap: automaticGap ? 'auto' : gap,
            crossGap: automaticCrossGap ? 'auto' : crossGap,
            wrap,
            autoSpacing,
            scrollSnapping,
            autoScrollToEdge,
          };
    return (
      <AutoLayout
        {...args}
        {...flow}
        width={widthMode === 'hug' ? 'hug' : width}
        height={heightMode === 'hug' ? 'hug' : height}
        canvasStacking={firstOnTop ? 'first-on-top' : 'last-on-top'}
        style={frameStyle}
      >
        <AutoLayout.Item width={80} height={40} style={tileStyle}>
          Fixed
        </AutoLayout.Item>
        {[1, 2].map((item) => (
          <AutoLayout.Item
            key={item}
            width={fillItems && direction !== 'vertical' ? 'fill' : 80}
            height={fillItems && direction === 'vertical' ? 'fill' : 40}
            style={tileStyle}
          >
            {fillItems ? 'Fill' : 'Fixed'} {item}
          </AutoLayout.Item>
        ))}
      </AutoLayout>
    );
  },
};

function Tile({
  id,
  width = 40,
  height = 24,
}: {
  id: string;
  width?: number | 'fill';
  height?: number | 'fill';
}) {
  return (
    <AutoLayout.Item data-testid={id} width={width} height={height} style={tileStyle}>
      {id.split('-').at(-1)}
    </AutoLayout.Item>
  );
}

export const SizingAndSpacing: Story = {
  render: () => (
    <AutoLayout direction="vertical" gap={12} as="section" aria-label="Sizing and spacing examples">
      <AutoLayout
        data-testid="horizontal"
        width={400}
        height={80}
        padding={12}
        gap={8}
        style={frameStyle}
      >
        <Tile id="horizontal-fixed" width={80} />
        <Tile id="horizontal-first" width="fill" height="fill" />
        <Tile id="horizontal-second" width="fill" />
      </AutoLayout>
      <AutoLayout
        data-testid="vertical"
        direction="vertical"
        width={180}
        height={300}
        padding={10}
        gap={10}
        horizontalAlignment="trailing"
        style={frameStyle}
      >
        <Tile id="vertical-fixed" width={50} height={50} />
        <Tile id="vertical-first" width="fill" height="fill" />
        <Tile id="vertical-second" height="fill" />
      </AutoLayout>
      <AutoLayout data-testid="padded-fill" width={300} gap={10} style={frameStyle}>
        <AutoLayout data-testid="padded-first" width="fill" padding={10}>
          <Tile id="content-first" />
        </AutoLayout>
        <AutoLayout
          data-testid="padded-second"
          width="fill"
          stroke={{ width: 5, color: 'currentColor' }}
        >
          <Tile id="content-second" />
        </AutoLayout>
      </AutoLayout>
      <AutoLayout data-testid="bounded-fill" width={280} gap={10} style={frameStyle}>
        <AutoLayout.Item
          width="fill"
          maxWidth={60}
          height={24}
          data-testid="bounded-first"
          style={tileStyle}
        />
        <Tile id="bounded-second" width="fill" />
      </AutoLayout>
      <AutoLayout
        data-testid="stroke-padding"
        width={12}
        height={12}
        padding={10}
        stroke={{ width: 2, color: 'currentColor' }}
      />
      <AutoLayout
        data-testid="auto"
        width={300}
        height={42}
        padding={10}
        gap="auto"
        style={frameStyle}
      >
        <Tile id="auto-first" />
        <Tile id="auto-middle" width={60} />
        <Tile id="auto-last" />
      </AutoLayout>
      {(['between', 'around', 'evenly'] as const).map((mode) => (
        <AutoLayout
          key={mode}
          direction="vertical"
          data-testid={mode}
          width={80}
          height={100}
          gap="auto"
          autoSpacing={mode}
          padding={10}
          style={frameStyle}
        >
          <Tile id={`${mode}-single`} />
        </AutoLayout>
      ))}
      {(['between', 'around', 'evenly'] as const).map((mode) => (
        <AutoLayout
          key={mode}
          data-testid={`overflow-${mode}`}
          width={100}
          gap="auto"
          autoSpacing={mode}
          style={frameStyle}
        >
          <Tile id={`overflow-${mode}-first`} width={70} />
          <Tile id={`overflow-${mode}-second`} width={70} />
        </AutoLayout>
      ))}
    </AutoLayout>
  ),
};

export const GridWrapAndStacking: Story = {
  render: () => (
    <AutoLayout
      direction="vertical"
      gap={12}
      as="section"
      aria-label="Wrapping, grid and stacking examples"
    >
      {(['horizontal', 'vertical'] as const).map((direction) => (
        <AutoLayout
          key={direction}
          data-testid={`wrap-${direction}`}
          direction={direction}
          width={direction === 'horizontal' ? 126 : 'hug'}
          height={direction === 'vertical' ? 60 : 'hug'}
          wrap
          gap={8}
          crossGap={10}
          style={frameStyle}
        >
          {['first', 'second', 'third'].map((name) => (
            <Tile key={name} id={`wrap-${direction}-${name}`} width={50} />
          ))}
        </AutoLayout>
      ))}
      <AutoLayout
        data-testid="wrap-auto"
        width={110}
        height={120}
        wrap
        gap={8}
        crossGap="auto"
        style={frameStyle}
      >
        <Tile id="wrap-auto-first" width={50} />
        <Tile id="wrap-auto-second" width={50} />
        <Tile id="wrap-auto-third" width={50} />
      </AutoLayout>
      <AutoLayout
        data-testid="wrap-stretch"
        width={110}
        height={120}
        wrap
        gap={8}
        style={frameStyle}
      >
        <Tile id="wrap-stretch-first" width={50} height="fill" />
        <Tile id="wrap-stretch-second" width={50} height="fill" />
        <Tile id="wrap-stretch-third" width={50} height="fill" />
      </AutoLayout>
      <AutoLayout
        data-testid="rtl"
        dir="rtl"
        width={120}
        height={60}
        padding={{ horizontal: 10, right: 16, top: 8, bottom: 12 }}
        verticalAlignment="bottom"
        gap={-12}
        style={frameStyle}
      >
        <Tile id="rtl-first" />
        <Tile id="rtl-second" />
      </AutoLayout>
      {[83, 84].map((width) => (
        <AutoLayout
          key={width}
          data-testid={`overlap-wrap-${width}`}
          width={width}
          wrap
          gap={-16}
          crossGap={6}
          style={frameStyle}
        >
          <Tile id={`overlap-wrap-${width}-first`} width={50} />
          <Tile id={`overlap-wrap-${width}-second`} width={50} />
        </AutoLayout>
      ))}
      <AutoLayout
        data-testid="grid"
        direction="grid"
        width={300}
        height={112}
        columns={[60, 'fill', { fr: 2 }]}
        rows={['hug', 'fill']}
        columnGap={10}
        rowGap={8}
        style={frameStyle}
      >
        <Tile id="grid-first" width="fill" />
        <Tile id="grid-second" width="fill" />
        <Tile id="grid-third" width="fill" />
        <AutoLayout.Item
          data-testid="grid-span"
          width="fill"
          height="fill"
          cell={{ column: 2, row: 2, columnSpan: 2 }}
          style={tileStyle}
        >
          Span
        </AutoLayout.Item>
        <AutoLayout.Item
          data-testid="grid-aligned"
          width={20}
          height={18}
          cell={{ column: 1, row: 2, horizontalAlignment: 'trailing', verticalAlignment: 'bottom' }}
          style={tileStyle}
        >
          End
        </AutoLayout.Item>
      </AutoLayout>
      {(['first-on-top', 'last-on-top'] as const).map((stacking) => (
        <AutoLayout
          key={stacking}
          data-testid={stacking}
          gap={-12}
          canvasStacking={stacking}
          style={frameStyle}
        >
          <AutoLayout.Item hidden width={40} height={24} />
          {['A', 'B', 'C'].map((letter) => (
            <AutoLayout.Item
              as="button"
              key={letter}
              type="button"
              width={40}
              height={24}
              style={tileStyle}
            >
              {letter}
            </AutoLayout.Item>
          ))}
        </AutoLayout>
      ))}
      <AutoLayout
        data-testid="clip"
        width={120}
        height={60}
        padding={10}
        clipContent
        style={frameStyle}
      >
        <Tile id="clip-flow" />
        <AutoLayout.Item
          as={Button}
          data-testid="clip-button"
          width={54}
          height={28}
          absolute={{ top: 10, left: 104 }}
        >
          Pinned
        </AutoLayout.Item>
        <AutoLayout.Item
          data-testid="clip-stretch"
          height={12}
          absolute={{ left: 8, right: 8, bottom: 4 }}
          style={tileStyle}
        >
          Inset
        </AutoLayout.Item>
      </AutoLayout>
    </AutoLayout>
  ),
};

function HugToFixedExample() {
  const [fills, setFills] = useState(false);
  const [fixed, setFixed] = useState(false);
  return (
    <AutoLayout direction="vertical" gap={8}>
      <AutoLayout gap={8}>
        <Button onClick={() => setFills(!fills)}>Toggle child Fill</Button>
        <Button onClick={() => setFixed(!fixed)}>Toggle explicit frame width</Button>
      </AutoLayout>
      <AutoLayout
        data-testid="hug"
        width={fixed ? 160 : 'hug'}
        padding={10}
        gap={8}
        style={frameStyle}
      >
        <Tile id="hug-first" />
        <AutoLayout.Item data-testid="hug-target" width={fills ? 'fill' : 'hug'} style={tileStyle}>
          <span style={{ display: 'block', width: fills ? 220 : 32, height: 24 }} />
        </AutoLayout.Item>
      </AutoLayout>
    </AutoLayout>
  );
}

export const HugToFixed: Story = { render: () => <HugToFixedExample /> };

function LayoutMotionExample() {
  const [layout, setLayout] = useState(0);
  const [withoutAnimation, setWithoutAnimation] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [vertical, setVertical] = useState(false);
  const [clip, setClip] = useState(false);

  return (
    <>
      <AutoLayoutFlow display="block">
        <Button onClick={() => setLayout((step) => (step + 1) % 3)}>Change layout</Button>
        <Button onClick={() => setVertical(!vertical)}>Change direction</Button>
        <Button onClick={() => setExpanded(!expanded)}>Change content</Button>
        <Button aria-pressed={clip} onClick={() => setClip(!clip)}>
          Clip content
        </Button>
        <Button
          aria-pressed={withoutAnimation}
          onClick={() => setWithoutAnimation(!withoutAnimation)}
        >
          Disable layout motion
        </Button>
      </AutoLayoutFlow>
      <AutoLayout
        data-testid="motion-frame"
        withoutAnimation={withoutAnimation || undefined}
        clipContent={clip}
        width={layout === 0 ? 240 : layout === 1 ? 360 : 300}
        height="hug"
        direction={vertical ? 'vertical' : 'horizontal'}
        gap={layout === 1 ? 'auto' : 12}
        padding={layout === 0 ? 12 : layout === 1 ? 28 : 16}
        verticalAlignment={layout === 1 ? 'center' : 'top'}
        style={frameStyle}
      >
        <AutoLayout
          data-testid="motion-nested"
          direction="vertical"
          width={layout === 1 ? 120 : 80}
          padding={8}
          style={tileStyle}
        >
          <Tile id="motion-label" width={40} />
          {expanded && <Tile id="motion-extra" width={40} height={32} />}
        </AutoLayout>
        <Tile id="motion-last" width={80} height={20} />
        <AutoLayout.Item
          data-testid="motion-overflow"
          width={96}
          height={16}
          absolute={{ left: 'calc(100% - 24px)', top: 12 }}
          style={tileStyle}
        >
          Overflow
        </AutoLayout.Item>
      </AutoLayout>
    </>
  );
}

export const LayoutMotion: Story = { render: () => <LayoutMotionExample /> };

function OverflowExample() {
  const [items, setItems] = useState(() => Array.from({ length: 9 }, (_, index) => index + 1));
  const next = useRef(10);
  const [horizontal, setHorizontal] = useState(false);
  const [alignment, setAlignment] = useState<'start' | 'center' | 'end'>('end');
  const [alpha, setAlpha] = useState(true);
  const [snapping, setSnapping] = useState(false);
  const [follow, setFollow] = useState(false);
  const [wrap, setWrap] = useState(false);
  const [withoutAnimation, setWithoutAnimation] = useState(false);
  const [rtl, setRtl] = useState(false);

  function insert(atStart: boolean) {
    const id = next.current++;
    setItems((list) => (atStart ? [id, ...list] : [...list, id]));
  }

  return (
    <AutoLayoutFlow className="pk-story-stack">
      <AutoLayoutFlow className="pk-story-row">
        <Button aria-pressed={horizontal} onClick={() => setHorizontal(!horizontal)}>
          Horizontal
        </Button>
        {(['start', 'center', 'end'] as const).map((position) => (
          <Button
            key={position}
            aria-pressed={alignment === position}
            onClick={() => setAlignment(position)}
          >
            {position}
          </Button>
        ))}
        <Button aria-pressed={rtl} onClick={() => setRtl(!rtl)}>
          Right to left
        </Button>
        <Button aria-pressed={wrap} onClick={() => setWrap(!wrap)}>
          Wrap
        </Button>
        <Button aria-pressed={alpha} onClick={() => setAlpha(!alpha)}>
          Overflow alpha
        </Button>
        <Button aria-pressed={snapping} onClick={() => setSnapping(!snapping)}>
          Scroll snapping
        </Button>
        <Button aria-pressed={follow} onClick={() => setFollow(!follow)}>
          Auto-scroll to edge
        </Button>
        <Button
          aria-pressed={withoutAnimation}
          onClick={() => setWithoutAnimation(!withoutAnimation)}
        >
          Disable layout motion
        </Button>
      </AutoLayoutFlow>
      <AutoLayoutFlow className="pk-story-row">
        <Button onClick={() => insert(true)}>Insert first</Button>
        <Button onClick={() => insert(false)}>Append last</Button>
        <Button onClick={() => setItems((list) => list.slice(1))}>Remove first</Button>
        <Button onClick={() => setItems((list) => list.slice(0, -1))}>Remove last</Button>
      </AutoLayoutFlow>
      <AutoLayout
        as="section"
        aria-label="Scrollable layers"
        data-testid="overflow-frame"
        dir={rtl ? 'rtl' : 'ltr'}
        width={288}
        height={horizontal ? 120 : 176}
        direction={horizontal ? 'horizontal' : 'vertical'}
        horizontalAlignment={
          horizontal
            ? ({ start: 'leading', center: 'center', end: 'trailing' } as const)[alignment]
            : 'leading'
        }
        verticalAlignment={
          !horizontal
            ? ({ start: 'top', center: 'center', end: 'bottom' } as const)[alignment]
            : 'top'
        }
        padding={8}
        gap={8}
        wrap={wrap}
        clipContent
        overflowAlpha={alpha}
        scrollSnapping={snapping}
        autoScrollToEdge={follow}
        withoutAnimation={withoutAnimation}
        style={frameStyle}
      >
        {items.map((id) => (
          <Tile
            key={id}
            id={`overflow-item-${id}`}
            width={horizontal ? 72 : wrap ? 120 : 'fill'}
            height={40}
          />
        ))}
      </AutoLayout>
    </AutoLayoutFlow>
  );
}

export const OverflowAndScroll: Story = { render: () => <OverflowExample /> };
