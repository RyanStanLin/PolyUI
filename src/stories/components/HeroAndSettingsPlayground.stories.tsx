import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { FileIcon, GraphIcon, ShieldCheckIcon } from '@primer/octicons-react';
import {
  HeroHeading,
  SettingsDrawerRow,
  SettingsGroup,
  SettingsRow,
  SettingsSelectRow,
  SettingsSubtitle,
  SettingsTextInputRow,
  SettingsView,
  type HeroArtworkLayer,
} from '../../index';
import './HeroAndSettingsPlayground.css';
import { AutoLayoutFlow } from '../../components/AutoLayout/Flow';

const meta = {
  title: 'Playgrounds & Docs/Hero and Settings',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const figure = new URL('../assets/tradesgiving/header-figure.webp', import.meta.url).href;
const leavesLeft = new URL('../assets/tradesgiving/header-leaves-left.webp', import.meta.url).href;
const leavesRight = new URL('../assets/tradesgiving/header-leaves-right.webp', import.meta.url)
  .href;

const headerTexture = new URL('../assets/tradesgiving/header-texture.webp', import.meta.url).href;
const REFERENCE_SHELL_HEADER = 106;

const art: HeroArtworkLayer[] = [
  { src: leavesLeft, width: 'min(24.7222vw, 356px)', left: '0', top: '0', desktopOnly: true },
  { src: leavesRight, width: 'min(24.7222vw, 356px)', right: '0', top: '0', desktopOnly: true },
  {
    src: figure,
    width: '35.6944%',
    left: '53.9931%',
    top: '-19.9597%',
    frame: 'stage',
    desktopOnly: true,
  },
];

export const TradesgivingHero: Story = {
  render: () => (
    <AutoLayoutFlow
      as="main"
      display="block"
      className="pk-reference-page pk-reference-page--hero pk-reference-page--tradesgiving"
    >
      <HeroHeading
        title="Happy Tradesgiving"
        eyebrow="Polymarket wishes you a"
        backgroundColor="#3a1e10"
        texture={{ src: headerTexture, size: '1180.8px 384px' }}
        bleedTop={REFERENCE_SHELL_HEADER}
        stickyOffset={REFERENCE_SHELL_HEADER}
        artwork={art}
      />
      <AutoLayoutFlow display="block" className="pk-reference-page__body">
        <h2 className="pk-reference-page__desktop-heading">Place your daily trade</h2>
        <h1 className="pk-reference-page__mobile-heading">Happy Tradesgiving</h1>
        <p>Every day of trading unlocks a new bonus</p>
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  ),
};

const EDGE_COLOR_IMAGE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="48"><path fill="#3a1e10" d="M0 0h96v48H0z"/><circle fill="#c27237" cx="70" cy="25" r="18"/></svg>',
  );
export const SampledHero: Story = {
  render: () => (
    <AutoLayoutFlow as="main" display="block" className="pk-reference-page pk-reference-page--hero">
      <HeroHeading title="Image Edge Color" image={EDGE_COLOR_IMAGE} />
      <AutoLayoutFlow display="block" className="pk-reference-page__body">
        <h2>Content after the hero</h2>
      </AutoLayoutFlow>
    </AutoLayoutFlow>
  ),
};

function PrivacyEmblem() {
  return (
    <svg viewBox="0 0 30 14" aria-hidden="true">
      <path
        clipRule="evenodd"
        d="M7.4,12.8h6.8l3.1-11.6H7.4C4.2,1.2,1.6,3.8,1.6,7S4.2,12.8,7.4,12.8z"
        fill="#FFFFFF"
        fillRule="evenodd"
      />
      <path
        clipRule="evenodd"
        d="M22.6,0H7.4c-3.9,0-7,3.1-7,7s3.1,7,7,7h15.2c3.9,0,7-3.1,7-7S26.4,0,22.6,0z M1.6,7c0-3.2,2.6-5.8,5.8-5.8 h9.9l-3.1,11.6H7.4C4.2,12.8,1.6,10.2,1.6,7z"
        fill="#0066FF"
        fillRule="evenodd"
      />
      <path
        d="M24.6,4c0.2,0.2,0.2,0.6,0,0.8l0,0L22.5,7l2.2,2.2c0.2,0.2,0.2,0.6,0,0.8c-0.2,0.2-0.6,0.2-0.8,0 l0,0l-2.2-2.2L19.5,10c-0.2,0.2-0.6,0.2-0.8,0c-0.2-0.2-0.2-0.6,0-0.8l0,0L20.8,7l-2.2-2.2c-0.2-0.2-0.2-0.6,0-0.8 c0.2-0.2,0.6-0.2,0.8,0l0,0l2.2,2.2L23.8,4C24,3.8,24.4,3.8,24.6,4z"
        fill="#FFFFFF"
      />
      <path
        d="M12.7,4.1c0.2,0.2,0.3,0.6,0.1,0.8l0,0L8.6,9.8C8.5,9.9,8.4,10,8.3,10c-0.2,0.1-0.5,0.1-0.7-0.1l0,0 L5.4,7.7c-0.2-0.2-0.2-0.6,0-0.8c0.2-0.2,0.6-0.2,0.8,0l0,0L8,8.6l3.8-4.5C12,3.9,12.4,3.9,12.7,4.1z"
        fill="#0066FF"
      />
    </svg>
  );
}

function PrivacyExample() {
  const [analytics, setAnalytics] = useState(false);
  const [sharing, setSharing] = useState(false);
  return (
    <AutoLayoutFlow as="main" display="block" className="pk-reference-page">
      <SettingsView
        title="Your Privacy Choices"
        description="Opt out of the sale or sharing of your personal information, or review the choices you have already made. Your choices apply in this browser."
        emblem={<PrivacyEmblem />}
      >
        <SettingsGroup>
          <SettingsRow
            label="Essential"
            icon={ShieldCheckIcon}
            checked
            disabled
            onChange={() => {}}
          />
          <SettingsRow
            label="Analytics"
            icon={GraphIcon}
            checked={analytics}
            onChange={setAnalytics}
          />
          <SettingsRow
            label="Sale or sharing of personal information"
            icon={FileIcon}
            checked={sharing}
            onChange={setSharing}
          />
        </SettingsGroup>
      </SettingsView>
    </AutoLayoutFlow>
  );
}

export const PrivacySettings: Story = { render: () => <PrivacyExample /> };

function AccountSettingsExample() {
  const [name, setName] = useState('Alex Trader');
  const [odds, setOdds] = useState('percentage');
  const [preview, setPreview] = useState(true);
  const [notifications, setNotifications] = useState(false);

  return (
    <AutoLayoutFlow as="main" display="block" className="pk-reference-page">
      <SettingsView
        title="Account settings"
        description="Manage your profile and trading preferences."
      >
        <SettingsGroup title="Profile">
          <SettingsTextInputRow
            label="Display name"
            description="Shown beside your comments."
            inputProps={{ value: name, onChange: (event) => setName(event.target.value) }}
          />
        </SettingsGroup>
        <SettingsGroup title="Preferences">
          <SettingsSubtitle description="Choose how order information appears in the interface.">
            Trading display
          </SettingsSubtitle>
          <SettingsSelectRow
            label="Odds format"
            selectProps={{
              value: odds,
              onChange: setOdds,
              options: [
                { value: 'percentage', label: 'Percentage' },
                { value: 'price', label: 'Cents' },
                { value: 'decimal', label: 'Decimal' },
              ],
            }}
          />
          <SettingsRow label="Order previews" checked={preview} onChange={setPreview} />
          <SettingsDrawerRow label="Notifications" drawerTitle="Notification settings">
            <SettingsGroup>
              <SettingsRow
                label="Order updates"
                checked={notifications}
                onChange={setNotifications}
              />
            </SettingsGroup>
          </SettingsDrawerRow>
        </SettingsGroup>
      </SettingsView>
    </AutoLayoutFlow>
  );
}

export const AccountSettings: Story = { render: () => <AccountSettingsExample /> };
