import type { Meta, StoryObj } from '@storybook/react'
import React from 'react'
import {
    Activity,
    Bell,
    CreditCard,
    House,
    Settings,
    Sparkles,
} from 'lucide-react'
import { SidebarV3 } from '../../../../../packages/blend/lib/components/SidebarV3'
import { FOUNDATION_THEME } from '../../../../../packages/blend/lib/tokens'
import type { DirectoryData } from '../../../../../packages/blend/lib/components/Directory/types'
import ThemeProvider from '../../../../../packages/blend/lib/context/ThemeProvider'
import {
    getA11yConfig,
    CHROMATIC_CONFIG,
} from '../../../.storybook/a11y.config'

const data: DirectoryData[] = [
    {
        items: [
            {
                id: 'home',
                label: 'Home',
                leftSlot: <House size={16} />,
                href: '#home',
                showOnMobile: true,
            },
            {
                id: 'connectors',
                label: 'Connectors',
                leftSlot: <Settings size={16} />,
                href: '#connectors',
            },
            {
                id: 'analytics',
                label: 'Analytics',
                leftSlot: <Activity size={16} />,
                items: [
                    {
                        id: 'transactions',
                        label: 'Transactions',
                        href: '#transactions',
                    },
                    { id: 'refunds', label: 'Refunds', href: '#refunds' },
                ],
            },
        ],
    },
    {
        label: 'Products',
        items: [
            {
                id: 'payments',
                label: 'Payments',
                leftSlot: <CreditCard size={16} />,
                items: [
                    { id: 'orders', label: 'Orders', href: '#orders' },
                    {
                        id: 'subscriptions',
                        label: 'Subscriptions',
                        href: '#subscriptions',
                    },
                ],
            },
        ],
    },
]

// Mirrors the Figma "v3 topbar" (Blend DS, node 37474-11021): 48px gray/950
// bar (height/padding come from SIDEBARV3 tokens), brand + start slot on the
// left; 28px icon buttons (8px gap), unread badge and genius CTA on the right.
// Figma uses Phosphor Pulse/Gear/Bell; lucide equivalents are used here.
const stripColors = FOUNDATION_THEME.colors

const StripIconButton = ({
    label,
    icon,
    iconColor,
    count,
}: {
    label: string
    icon: React.ReactNode
    iconColor?: string
    count?: number
}) => {
    const [hovered, setHovered] = React.useState(false)
    return (
        <button
            type="button"
            aria-label={count ? `${label}, ${count} unread` : label}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: FOUNDATION_THEME.unit[28],
                height: FOUNDATION_THEME.unit[28],
                padding: 0,
                border: 'none',
                borderRadius: FOUNDATION_THEME.border.radius[6],
                cursor: 'pointer',
                backgroundColor: hovered
                    ? stripColors.gray[800]
                    : 'transparent',
                color:
                    iconColor ??
                    (hovered ? stripColors.gray[0] : stripColors.gray[300]),
            }}
        >
            {icon}
            {count ? (
                <span
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        top: `-${FOUNDATION_THEME.unit[4]}`,
                        right: `-${FOUNDATION_THEME.unit[4]}`,
                        minWidth: FOUNDATION_THEME.unit[18],
                        height: FOUNDATION_THEME.unit[18],
                        boxSizing: 'border-box',
                        padding:
                            count > 9 ? `0 ${FOUNDATION_THEME.unit[4]}` : 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: FOUNDATION_THEME.border.radius.full,
                        backgroundColor: stripColors.red[500],
                        color: stripColors.gray[0],
                        boxShadow: `0 0 0 ${FOUNDATION_THEME.unit[2]} ${stripColors.gray[950]}`,
                        fontSize: `${FOUNDATION_THEME.font.size.body.xs.fontSize}px`,
                        lineHeight: `${FOUNDATION_THEME.font.size.body.xs.lineHeight}px`,
                        fontWeight: FOUNDATION_THEME.font.weight[600],
                    }}
                >
                    {count > 99 ? '99+' : count}
                </span>
            ) : null}
        </button>
    )
}

const TopStrip = ({ cta }: { cta?: React.ReactNode }) => (
    <>
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: FOUNDATION_THEME.unit[8],
            }}
        >
            <span
                aria-label="Juspay"
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: FOUNDATION_THEME.unit[6],
                    height: FOUNDATION_THEME.unit[20],
                    color: stripColors.gray[0],
                    fontWeight: FOUNDATION_THEME.font.weight[600],
                    letterSpacing: '0.08em',
                }}
            >
                <span aria-hidden="true">◉</span>
                <span aria-hidden="true">JUSPAY</span>
            </span>
        </div>
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: FOUNDATION_THEME.unit[12],
            }}
        >
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: FOUNDATION_THEME.unit[8],
                }}
            >
                <StripIconButton
                    label="System health"
                    icon={<Activity size={16} aria-hidden="true" />}
                    iconColor={stripColors.green[500]}
                />
                <StripIconButton
                    label="Settings"
                    icon={<Settings size={16} aria-hidden="true" />}
                />
                <StripIconButton
                    label="Notifications"
                    icon={<Bell size={16} aria-hidden="true" />}
                    count={4}
                />
            </div>
            {cta ? (
                <>
                    <span
                        aria-hidden="true"
                        style={{
                            width: FOUNDATION_THEME.unit[1],
                            height: FOUNDATION_THEME.unit[20],
                            backgroundColor: stripColors.gray[700],
                        }}
                    />
                    {cta}
                </>
            ) : null}
        </div>
    </>
)

const strip = (
    <TopStrip
        cta={
            <button
                type="button"
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: FOUNDATION_THEME.unit[6],
                    border: 'none',
                    background: 'transparent',
                    color: FOUNDATION_THEME.colors.gray[0],
                    cursor: 'pointer',
                }}
            >
                <Sparkles size={16} aria-hidden="true" /> Ask Genius
            </button>
        }
    />
)

const search = {
    value: '',
    onChange: () => {},
    shortcut: '⌘K',
}

const meta: Meta<typeof SidebarV3> = {
    title: 'Components/SidebarV3',
    component: SidebarV3,
    parameters: {
        layout: 'fullscreen',
        a11y: getA11yConfig('interactive'),
        chromatic: CHROMATIC_CONFIG,
        docsSubtitle:
            'Euler D frame with app supplied navigation and controls.',
        docs: {
            description: {
                component: `
## Usage
Pass navigation through \`data\`, account controls through \`topStrip\`, and quick search through \`search\` (Blend's \`TextInputV2\`). Use \`sidebarSearch\` only for a fully custom control.

## Features
- Rounded application surface below a token controlled strip
- Nested Directory navigation and V2 mobile navigation
- Controlled or uncontrolled expansion and selection

## Accessibility and verification
Use keyboard Tab, Enter, and arrow keys to inspect navigation. Check collapsed, nested, mobile, and reduced motion states in Storybook's accessibility and viewport panels. App supplied slots must provide accessible names and handlers.
`,
            },
        },
    },
    decorators: [
        (Story) => (
            <ThemeProvider>
                <Story />
            </ThemeProvider>
        ),
    ],
    args: {
        data,
        topStrip: strip,
        search,
        merchantInfo: {
            items: [{ label: 'Integrating merchant', value: 'integrating' }],
            selected: 'integrating',
            onSelect: () => {},
        },
        defaultExpandedItems: ['analytics'],
        showHierarchyLines: true,
        children: (
            <main style={{ padding: 24 }}>
                <h1>Dashboard</h1>
                <p>Signed-off D-shaped reference content.</p>
            </main>
        ),
    },
    tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof SidebarV3>

export const Default: Story = {}
export const SignedOffD: Story = {}
export const Collapsed: Story = { args: { defaultIsExpanded: false } }
export const NestedSelected: Story = {
    args: {
        activeItem: 'analytics/transactions',
        defaultExpandedItems: ['analytics'],
    },
}
export const LongMerchantLabel: Story = {
    args: {
        merchantInfo: {
            items: [
                {
                    label: 'A merchant with a very long account name for truncation',
                    value: 'long',
                },
            ],
            selected: 'long',
            onSelect: () => {},
        },
    },
}
export const Mobile: Story = {
    parameters: { viewport: { defaultViewport: 'mobile1' } },
}
export const Dark: Story = {
    decorators: [
        (Story) => (
            <ThemeProvider theme="dark">
                <Story />
            </ThemeProvider>
        ),
    ],
}
