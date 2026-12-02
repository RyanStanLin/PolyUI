import type { Preview } from '@storybook/react';
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import './preview.css';
import { PolyThemeProvider } from '../src/providers/PolyThemeProvider';
import type { OddsFormat, PolyTheme } from '../src/tokens';
import { AutoLayoutFlow } from '../src/components/AutoLayout/Flow';

const preview: Preview = {
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Global PolyKit Light / Dark theme',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'system', title: 'System' },
        ],
        dynamicTitle: true,
      },
    },
    oddsFormat: {
      name: 'Odds Format',
      description: 'Polymarket US odds formatting',
      toolbar: {
        title: 'Odds',
        icon: 'graphbar',
        items: [
          { value: 'percentage', title: 'Percent (64%)' },
          { value: 'price', title: 'Cents (64¢)' },
          { value: 'decimal', title: 'Decimal (1.56)' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    oddsFormat: 'percentage',
  },
  parameters: {
    backgrounds: { disable: true },
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      toc: true,
    },
    options: {
      storySort: {
        order: [
          'Docs',
          ['Introduction'],
          'Playgrounds & Docs',
          [
            'DynamicText & NumberFlow',
            'Button & IconButton',
            'Badge, CounterLabel & Token',
            'ActionMenu & Select',
            'DataTable & MobileBottomNav',
          ],
          'Foundations',
          ['Colors', 'Typography', 'Size & Spacing', 'Smooth Curve', 'Motion & Octicons'],
          'Primitives',
          'Controls',
          'Navigation',
          'Data',
          'Trading',
          'Overlays & Feedback',
          'Templates',
        ],
      },
    },
    a11y: {
      context: '#storybook-root',
    },
  },
  decorators: [
    (Story, context) => {
      const theme = (context.globals.theme as PolyTheme | undefined) ?? 'light';
      const oddsFormat = (context.globals.oddsFormat as OddsFormat | undefined) ?? 'percentage';
      const layout = context.parameters.layout ?? 'padded';
      const resolvedTheme =
        theme === 'system' &&
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : theme === 'system'
            ? 'light'
            : theme;

      return (
        <PolyThemeProvider theme={theme} oddsFormat={oddsFormat} applyToDocument>
          <AutoLayoutFlow
            display="block"
            className="pk-sb-stage"
            data-theme={resolvedTheme}
            data-layout={layout}
          >
            <Story />
          </AutoLayoutFlow>
        </PolyThemeProvider>
      );
    },
  ],
};

export default preview;
