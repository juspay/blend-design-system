import { describe, expect, it } from 'vitest'
import { render, screen } from '../../test-utils'
import { declarationsOf } from '../Primitives/styleRules'
import TenantPanel from '../../../lib/components/Sidebar/TenantPanel'
import { getSidebarTokens } from '../../../lib/components/Sidebar/sidebar.tokens'
import { FOUNDATION_THEME } from '../../../lib/tokens'

const { border } = getSidebarTokens(FOUNDATION_THEME).lg.leftPanel.item

describe('TenantPanel', () => {
    it.each([
        ['an unselected', 'Beta', border.default, border.hover],
        ['the selected', 'Acme', border.active, border.active],
    ])(
        'recolors the border of %s tenant on hover, without a second line',
        (_name, label, atRest, onHover) => {
            render(
                <TenantPanel
                    items={[
                        {
                            label: 'Acme',
                            icon: <span>A</span>,
                            showInPanel: true,
                        },
                        {
                            label: 'Beta',
                            icon: <span>B</span>,
                            showInPanel: true,
                        },
                    ]}
                    selected="Acme"
                    onSelect={() => {}}
                />
            )
            const button = screen.getByRole('button', {
                name: new RegExp(label),
            })

            expect(declarationsOf(button)?.border).toBe(atRest)
            const hover = declarationsOf(button, ':hover')
            expect(hover?.border).toBe(onHover)
            expect(hover?.outline).toBeUndefined()
        }
    )
})
