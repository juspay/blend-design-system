import React, { useState } from 'react'
import { ResponsiveContainer } from 'recharts'
import { ChartType, CoreChartProps } from './types'
import { DEFAULT_COLORS } from './utils'
import { renderChart } from './renderChart'
import {
    getSeriesKeys,
    normalizeChartData,
    transformNestedData,
} from './ChartUtils'
import { useI18n } from '../../i18n/I18nContext'

export const CoreChart: React.FC<CoreChartProps> = ({
    chartType = ChartType.LINE,
    data: dataProp,
    colors = DEFAULT_COLORS,
    barsize,
    xAxis,
    yAxis,
    tooltip,
    funnelConfig,
    height = '100%',
    width = '100%',
    isSmallScreen = false,
    hoveredKey: externalHoveredKey,
    onHoveredKeyChange,
    selectedKeys = [],
    enableHover = false,
    lineSeriesKeys,
}) => {
    const { locale } = useI18n()
    const data = normalizeChartData(dataProp)

    const [internalHoveredKey, setInternalHoveredKey] = useState<string | null>(
        null
    )

    const hoveredKey =
        externalHoveredKey !== undefined
            ? externalHoveredKey
            : internalHoveredKey

    const handleHoveredKeyChange = (key: string | null) => {
        if (onHoveredKeyChange) {
            onHoveredKeyChange(key)
        } else if (enableHover) {
            setInternalHoveredKey(key)
        }
    }

    const flattenedData = transformNestedData(data, selectedKeys)
    const lineKeys = getSeriesKeys(data, chartType)

    return (
        <ResponsiveContainer width={width} height={height}>
            {renderChart({
                locale,
                flattenedData,
                chartType,
                hoveredKey:
                    enableHover || externalHoveredKey !== undefined
                        ? hoveredKey
                        : null,
                lineKeys,
                colors,
                setHoveredKey:
                    enableHover || onHoveredKeyChange
                        ? handleHoveredKeyChange
                        : () => {},
                data,
                selectedKeys,
                isSmallScreen,
                barsize,
                xAxis,
                yAxis,
                tooltip,
                funnelConfig,
                lineSeriesKeys,
            })}
        </ResponsiveContainer>
    )
}

export default CoreChart
