import { EmptyState } from '@juspay/blend-design-system'
import { findEntry } from './catalog'
import { navigate, useRoute, type Route } from './lib/useRoute'
import { ComponentPage } from './shell/ComponentPage'
import { OverviewPage } from './shell/OverviewPage'
import { Shell } from './shell/Shell'
import { SiteTheme } from './shell/SiteTheme'

const Page = ({ route: { set, name, isUnknown } }: { route: Route }) => {
    if (!name && !isUnknown) return <OverviewPage set={set} />
    const entry = name && findEntry(set, name)
    if (entry) return <ComponentPage key={`${set}/${name}`} entry={entry} />
    return (
        <EmptyState
            title="No component at this address"
            description="The link may be old, or the component may be in the other set."
            primaryAction={{
                label: 'See all components',
                onClick: () => navigate(set),
            }}
        />
    )
}

const App = () => {
    const route = useRoute()
    return (
        <SiteTheme>
            <Shell route={route}>
                <Page route={route} />
            </Shell>
        </SiteTheme>
    )
}

export default App
