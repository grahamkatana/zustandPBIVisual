import { DataView, ValueTypeDescriptor } from '../types/powerbi';
import { DimensionField, MeasureField } from '../stores/types';

export async function transformPowerBIData(dataView: DataView) {
    console.log('🔧 [Transformer] Starting data transformation');

    const categorical = dataView.categorical!;
    const dimensions: DimensionField[] = [];
    const measures: MeasureField[] = [];

    // Process dimensions (categories)
    if (categorical.categories) {
        categorical.categories.forEach((category: any, index: number) => {
            const values = Array.from(category.values || []);
            const uniqueValuesList = [...new Set(values)];

            const dimension: DimensionField = {
                id: `dim_${index}_${category.source.queryName || index}`,
                displayName: category.source.displayName || `Dimension ${index + 1}`,
                queryName: category.source.queryName || `dimension_${index}`,
                dataType: getDataType(category.source.type),
                values,
                uniqueValues: uniqueValuesList.length,
                uniqueValuesList: uniqueValuesList.slice(0, 100), // Limit for performance
                sampleValues: values.slice(0, 10),
                isActive: true,
                addedAt: new Date()
            };

            dimensions.push(dimension);

            console.log(`📋 [Transformer] Processed dimension: ${dimension.displayName}`, {
                type: dimension.dataType,
                values: values.length,
                unique: dimension.uniqueValues
            });
        });
    }

    // Process measures (values)
    if (categorical.values) {
        categorical.values.forEach((valueColumn: any, index: number) => {
            const values = (valueColumn.values || []).map((v: any) => Number(v) || 0);
            const validValues = values.filter((v: number) => !isNaN(v) && v !== null);

            const statistics = calculateStatistics(validValues);

            const measure: MeasureField = {
                id: `meas_${index}_${valueColumn.source.queryName || index}`,
                displayName: valueColumn.source.displayName || `Measure ${index + 1}`,
                queryName: valueColumn.source.queryName || `measure_${index}`,
                dataType: getMeasureDataType(valueColumn.source.type, valueColumn.source.format),
                values,
                aggregation: valueColumn.source.roles ? Object.keys(valueColumn.source.roles)[0] : undefined,
                format: valueColumn.source.format,
                statistics,
                isActive: true,
                addedAt: new Date()
            };

            measures.push(measure);

            console.log(`📈 [Transformer] Processed measure: ${measure.displayName}`, {
                type: measure.dataType,
                values: values.length,
                stats: statistics
            });
        });
    }

    const totalDataPoints = Math.max(
        categorical.categories?.[0]?.values?.length || 0,
        categorical.values?.[0]?.values?.length || 0
    );

    console.log('✅ [Transformer] Transformation complete:', {
        dimensions: dimensions.length,
        measures: measures.length,
        totalDataPoints
    });

    return { dimensions, measures, totalDataPoints };
}

function getDataType(type: ValueTypeDescriptor | undefined): 'text' | 'numeric' | 'date' | 'boolean' {
    if (!type) return 'text';
    if (type.text) return 'text';
    if (type.numeric || type.integer) return 'numeric';
    if (type.dateTime) return 'date';
    if (type.bool) return 'boolean';
    return 'text';
}

function getMeasureDataType(
    type: ValueTypeDescriptor | undefined,
    format?: string
): 'numeric' | 'integer' | 'currency' | 'percentage' {
    if (format?.includes('$')) return 'currency';
    if (format?.includes('%')) return 'percentage';
    if (type?.integer) return 'integer';
    return 'numeric';
}

function calculateStatistics(values: number[]) {
    if (values.length === 0) {
        return { min: 0, max: 0, sum: 0, average: 0, count: 0 };
    }

    const sum = values.reduce((a, b) => a + b, 0);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const average = sum / values.length;

    return {
        min,
        max,
        sum,
        average,
        count: values.length
    };
}