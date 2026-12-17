import type { ReactNode } from 'react'
import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import { ChevronRight } from 'lucide-react'
import Block from '../Primitives/Block/Block'
import PrimitiveText from '../Primitives/PrimitiveText/PrimitiveText'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import type { MultiSelectV2TokensType } from './multiSelectV2.tokens'
import type { MultiSelectV2ItemType } from './multiSelectV2.types'
// eslint-disable-next-line import-x/no-cycle -- intentional recursion: SubMenu renders MenuItem which renders SubMenu
import MultiSelectV2MenuItem from './MultiSelectV2MenuItem'

const MenuItemSlot = ({ slot }: { slot: ReactNode }) => (
    <Block flexShrink={0} height="auto" contentCentered>
        {slot}
    </Block>
)

type MultiSelectV2SubMenuProps = {
    item: MultiSelectV2ItemType
    onSelect: (value: string) => void
    selected: string[]
    maxSelections?: number
    focusIdentityEnabled?: boolean
}

const MultiSelectV2SubMenu = ({
    item,
    onSelect,
    selected,
    maxSelections,
    focusIdentityEnabled,
}: MultiSelectV2SubMenuProps) => {
    const multiSelectTokens =
        useResponsiveTokens<MultiSelectV2TokensType>('MULTI_SELECT_V2')

    return (
        <RadixMenu.Sub>
            <RadixMenu.SubTrigger asChild>
                <Block
                    role="option"
                    alignItems="center"
                    style={{
                        paddingTop:
                            multiSelectTokens.subMenu?.trigger?.paddingTop,
                        paddingRight:
                            multiSelectTokens.subMenu?.trigger?.paddingRight,
                        paddingBottom:
                            multiSelectTokens.subMenu?.trigger?.paddingBottom,
                        paddingLeft:
                            multiSelectTokens.subMenu?.trigger?.paddingLeft,
                        userSelect: 'none',
                    }}
                    margin={multiSelectTokens.subMenu?.trigger?.margin}
                    borderRadius={
                        multiSelectTokens.subMenu?.trigger?.borderRadius
                    }
                    outline="none"
                    border="none"
                    backgroundColor={
                        multiSelectTokens.menu.item.backgroundColor.default
                    }
                    _hover={{
                        backgroundColor:
                            multiSelectTokens.menu.item.backgroundColor.hover,
                    }}
                    _active={{
                        backgroundColor:
                            multiSelectTokens.menu.item.backgroundColor.active,
                    }}
                    _focus={{
                        backgroundColor:
                            multiSelectTokens.menu.item.backgroundColor.focus,
                    }}
                    _focusVisible={{
                        backgroundColor:
                            multiSelectTokens.menu.item.backgroundColor
                                .focusVisible,
                    }}
                >
                    <Block
                        display="flex"
                        alignItems="center"
                        gap={multiSelectTokens.menu.item.gap}
                        justifyContent="space-between"
                    >
                        <Block
                            as="span"
                            display="flex"
                            alignItems="center"
                            gap={multiSelectTokens.menu.item.gap}
                            flexGrow={1}
                        >
                            {item.slot1 && <MenuItemSlot slot={item.slot1} />}
                            <PrimitiveText
                                fontSize={
                                    multiSelectTokens.menu.item.option.fontSize
                                }
                                fontWeight={
                                    multiSelectTokens.menu.item.option
                                        .fontWeight
                                }
                                color={
                                    multiSelectTokens.menu.item.option.color
                                        .default
                                }
                                truncate
                            >
                                {item.label}
                            </PrimitiveText>
                        </Block>
                        {item.slot2 && <MenuItemSlot slot={item.slot2} />}
                        {item.slot3 && <MenuItemSlot slot={item.slot3} />}
                        {item.slot4 && <MenuItemSlot slot={item.slot4} />}
                        <Block flexShrink={0} size={20} contentCentered>
                            <ChevronRight
                                size={16}
                                color={multiSelectTokens.subLabel.color.default}
                            />
                        </Block>
                    </Block>
                </Block>
            </RadixMenu.SubTrigger>
            <RadixMenu.SubContent avoidCollisions sideOffset={8} asChild>
                <Block
                    backgroundColor={multiSelectTokens.menu.backgroundColor}
                    borderRadius={
                        multiSelectTokens.subMenu?.content?.borderRadius
                    }
                    style={{
                        paddingTop:
                            multiSelectTokens.subMenu?.content?.paddingTop,
                        paddingRight:
                            multiSelectTokens.subMenu?.content?.paddingRight,
                        paddingBottom:
                            multiSelectTokens.subMenu?.content?.paddingBottom,
                        paddingLeft:
                            multiSelectTokens.subMenu?.content?.paddingLeft,
                    }}
                    boxShadow={multiSelectTokens.trigger.boxShadow.container}
                    border={`1px solid ${multiSelectTokens.menu.border as string}`}
                >
                    {item.subMenu?.map((subItem, subIdx) => (
                        <MultiSelectV2MenuItem
                            key={subIdx}
                            item={subItem}
                            onSelect={onSelect}
                            selected={selected}
                            maxSelections={maxSelections}
                            focusIdentityEnabled={focusIdentityEnabled}
                            asOption={false}
                        />
                    ))}
                </Block>
            </RadixMenu.SubContent>
        </RadixMenu.Sub>
    )
}

export default MultiSelectV2SubMenu
