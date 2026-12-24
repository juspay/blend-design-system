import { Moon, Settings, Sun } from 'lucide-react'
import {
    ButtonV2,
    ButtonV2SubType,
    ButtonV2Type,
    MenuV2,
    MenuV2Alignment,
    SingleSelectV2,
    SingleSelectV2Alignment,
    SingleSelectV2Size,
    SingleSelectV2Variant,
    TabsV2,
    TabsV2List,
    TabsV2Size,
    TabsV2Trigger,
    TabsV2Variant,
    Theme,
} from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../packages/blend/lib/components/Text/Text'
import { useBreakpoints } from '../../../../packages/blend/lib/hooks/useBreakPoints'
import { type ComponentSet, findEntry } from '../catalog'
import { DEMO_LOCALES } from '../i18n/translations'
import { navigate, type Route } from '../lib/useRoute'
import { FixedTheme } from './SiteTheme'
import { BRANDS, useSettings, type Brand } from './settings'

const SetSwitch = ({ route }: { route: Route }) => {
    const switchTo = (value: string) => {
        const set = value as ComponentSet
        const entry = route.name && findEntry(route.set, route.name)
        navigate(set, entry ? entry.counterpart : undefined)
    }
    return (
        <TabsV2
            value={route.set}
            onValueChange={switchTo}
            variant={TabsV2Variant.PILLS}
            size={TabsV2Size.SM}
            fitContent
        >
            <TabsV2List aria-label="Component set">
                <TabsV2Trigger value="v1">V1</TabsV2Trigger>
                <TabsV2Trigger value="v2">V2</TabsV2Trigger>
            </TabsV2List>
        </TabsV2>
    )
}

const LanguageAndBrand = () => {
    const { brand, setBrand, locale, setLocale } = useSettings()
    return (
        <>
            <SingleSelectV2
                aria-label="Language"
                placeholder="Language"
                variant={SingleSelectV2Variant.NO_CONTAINER}
                size={SingleSelectV2Size.SM}
                menuDimensions={{ minWidth: 280 }}
                menuPosition={{ alignment: SingleSelectV2Alignment.END }}
                items={[
                    {
                        items: DEMO_LOCALES.map(({ value, label, note }) => ({
                            value,
                            label,
                            subLabel: note,
                        })),
                    },
                ]}
                selected={locale}
                onSelect={(value) => setLocale(value as typeof locale)}
            />
            <SingleSelectV2
                aria-label="Brand"
                placeholder="Brand"
                variant={SingleSelectV2Variant.NO_CONTAINER}
                size={SingleSelectV2Size.SM}
                menuPosition={{ alignment: SingleSelectV2Alignment.END }}
                items={[{ items: BRANDS }]}
                selected={brand}
                onSelect={(value) => setBrand(value as Brand)}
            />
        </>
    )
}

const LanguageAndBrandMenu = () => {
    const { brand, setBrand, locale, setLocale } = useSettings()
    return (
        <MenuV2
            alignment={MenuV2Alignment.END}
            trigger={
                <ButtonV2
                    aria-label="Language and brand"
                    buttonType={ButtonV2Type.SECONDARY}
                    subType={ButtonV2SubType.ICON_ONLY}
                    leftSlot={{ slot: <Settings size={16} /> }}
                />
            }
            items={[
                {
                    label: 'Brand',
                    showSeparator: true,
                    items: BRANDS.map(({ value, label }) => ({
                        label: { text: label },
                        selected: value === brand,
                        onClick: () => setBrand(value),
                    })),
                },
                {
                    label: 'Language',
                    items: DEMO_LOCALES.map(({ value, label }) => ({
                        label: { text: label },
                        selected: value === locale,
                        onClick: () => setLocale(value),
                    })),
                },
            ]}
        />
    )
}

/** Site-wide controls. The strip is always dark, so its controls are too. */
export const TopStrip = ({ route }: { route: Route }) => {
    const { theme, setTheme } = useSettings()
    const isSmall = useBreakpoints().breakPointLabel === 'sm'
    const isDark = theme === Theme.DARK
    return (
        <FixedTheme theme={Theme.DARK}>
            <Block display="flex" alignItems="center" gap={isSmall ? 12 : 24}>
                <Text variant="body.lg" fontWeight={600}>
                    Blend
                </Text>
                <SetSwitch route={route} />
            </Block>
            <Block display="flex" alignItems="center" gap={8}>
                {isSmall ? <LanguageAndBrandMenu /> : <LanguageAndBrand />}
                <ButtonV2
                    aria-label={
                        isDark ? 'Switch to light mode' : 'Switch to dark mode'
                    }
                    buttonType={ButtonV2Type.SECONDARY}
                    subType={ButtonV2SubType.ICON_ONLY}
                    leftSlot={{
                        slot: isDark ? <Sun size={16} /> : <Moon size={16} />,
                    }}
                    onClick={() => setTheme(isDark ? Theme.LIGHT : Theme.DARK)}
                />
            </Block>
        </FixedTheme>
    )
}
