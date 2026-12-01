import type { Meta, StoryObj } from '@storybook/react';
import { SmoothSurface } from '../../components/SmoothSurface';

const meta = {
  title: 'Playgrounds & Docs/SmoothSurface',
  component: SmoothSurface,
  tags: ['autodocs'],
  args: {
    radius: 'lg',
    shape: 'auto',
    shadow: 'middle',
    border: true,
    smoothing: 0.6,
    padding: '6',
    children: 'Content, border, and elevation share a single contour.',
  },
  argTypes: {
    shape: { control: 'select', options: ['auto', 'round', 'smooth'] },
    radius: {
      control: 'select',
      options: ['no', '3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', 'max'],
    },
    smoothing: { control: { type: 'range', min: 0, max: 1, step: 0.1 } },
    shadow: {
      control: 'select',
      options: ['none', 'flat', 'minimal-soft', 'minimal', 'middle', 'strong', 'dialog'],
    },
  },
} satisfies Meta<typeof SmoothSurface>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Capsule: Story = {
  args: { radius: 'max', children: 'Max radius uses round corners.' },
};
