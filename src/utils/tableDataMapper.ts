import { DimensionField, MeasureField } from '../stores/types';
import {
    TableDataRow,
    TableColumn,
    TableStructure,
    GroupedTableData,
    ApiTablePayload
} from '../types/tableTypes';

export class TableDataMapper {

    /**
     * Transform Power BI data into structured table format
     */
    static transformToTableStructure(
        dimensions: DimensionField[],
        measures: MeasureField[]
    ): TableStructure {
        console.log('🔄 [TableMapper] Transforming Power BI data to table structure');

        const columns = this.createColumns(dimensions, measures);
        const rows = this.createRows(dimensions, measures);
        const metadata = this.createMetadata(dimensions, measures, rows);

        const structure: TableStructure = {
            columns,
            rows,
            metadata
        };

        console.log('✅ [TableMapper] Generated table structure:', {
            columns: columns.length,
            rows: rows.length,
            dimensions: metadata.dimensionCount,
            measures: metadata.measureCount
        });

        return structure;
    }

    /**
     * Create column definitions from dimensions and measures
     */
    private static createColumns(
        dimensions: DimensionField[],
        measures: MeasureField[]
    ): TableColumn[] {
        return [
            // Map dimensions to columns
            ...dimensions.map(dimension => ({
                id: dimension.id,
                key: dimension.id,
                displayName: dimension.displayName,
                dataType: this.mapPowerBIDataType(dimension.dataType),
                fieldType: 'dimension' as const,
                formatType: this.getFormatType(dimension.dataType)
            })),

            // Map measures to columns
            ...measures.map(measure => ({
                id: measure.id,
                key: measure.id,
                displayName: measure.displayName,
                dataType: 'number' as const,
                fieldType: 'measure' as const,
                formatType: this.getFormatType(measure.dataType),
                aggregationType: 'sum' as const
            }))
        ];
    }

    /**
     * Create table rows by combining dimension and measure values
     */
    private static createRows(
        dimensions: DimensionField[],
        measures: MeasureField[]
    ): TableDataRow[] {
        const dataLength = this.getDataLength(dimensions, measures);

        return Array.from({ length: dataLength }, (_, index) => {
            const row: TableDataRow = {
                id: `row_${index}`,
                dimensions: this.extractDimensionValues(dimensions, index),
                measures: this.extractMeasureValues(measures, index),
                metadata: {
                    rowIndex: index,
                    timestamp: new Date(),
                    isAggregated: false
                }
            };

            return row;
        });
    }

    /**
     * Extract dimension values for a specific row index
     */
    private static extractDimensionValues(
        dimensions: DimensionField[],
        index: number
    ): Record<string, any> {
        return dimensions.reduce((acc, dimension) => {
            const rawValue = dimension.values[index];
            acc[dimension.id] = this.formatDimensionValue(rawValue, dimension.dataType);
            return acc;
        }, {} as Record<string, any>);
    }

    /**
     * Extract measure values for a specific row index
     */
    private static extractMeasureValues(
        measures: MeasureField[],
        index: number
    ): Record<string, number> {
        return measures.reduce((acc, measure) => {
            const rawValue = measure.values[index];
            acc[measure.id] = this.formatMeasureValue(rawValue);
            return acc;
        }, {} as Record<string, number>);
    }

    /**
     * Create metadata for the table structure
     */
    private static createMetadata(
        dimensions: DimensionField[],
        measures: MeasureField[],
        rows: TableDataRow[]
    ) {
        const dataString = JSON.stringify({ dimensions, measures });
        const dataHash = this.simpleHash(dataString);

        return {
            totalRows: rows.length,
            dimensionCount: dimensions.length,
            measureCount: measures.length,
            generatedAt: new Date(),
            dataHash
        };
    }

    /**
     * Group table data by specified dimensions
     */
    static groupTableData(
        tableStructure: TableStructure,
        groupByDimensions: string[]
    ): GroupedTableData {
        console.log('📊 [TableMapper] Grouping data by dimensions:', groupByDimensions);

        if (groupByDimensions.length === 0) {
            throw new Error('Must specify at least one dimension to group by');
        }

        // Group rows by dimension combinations
        const groupMap = new Map<string, TableDataRow[]>();

        tableStructure.rows.forEach(row => {
            const groupKey = this.createGroupKey(row, groupByDimensions);

            if (!groupMap.has(groupKey)) {
                groupMap.set(groupKey, []);
            }
            groupMap.get(groupKey)!.push(row);
        });

        // Create grouped data structure
        const groups = Array.from(groupMap.entries()).map(([groupKey, rows]) => {
            const groupValues = this.extractGroupValues(rows[0], groupByDimensions);
            const aggregatedMeasures = this.aggregateMeasures(rows, tableStructure);

            return {
                groupKey,
                groupValues,
                aggregatedMeasures,
                rowCount: rows.length,
                rows
            };
        });

        // Calculate totals across all groups
        const totals = this.calculateTotals(tableStructure.rows, tableStructure);

        return {
            groupByDimensions,
            groups,
            totals
        };
    }

    /**
     * Aggregate measures for a group of rows
     */
    private static aggregateMeasures(
        rows: TableDataRow[],
        tableStructure: TableStructure
    ): Record<string, number> {
        const measureColumns = tableStructure.columns.filter(col => col.fieldType === 'measure');

        return measureColumns.reduce((acc, column) => {
            const values = rows.map(row => row.measures[column.id] || 0);

            switch (column.aggregationType) {
                case 'sum':
                    acc[column.id] = values.reduce((sum, val) => sum + val, 0);
                    break;
                case 'avg':
                    acc[column.id] = values.reduce((sum, val) => sum + val, 0) / values.length;
                    break;
                case 'count':
                    acc[column.id] = values.length;
                    break;
                case 'min':
                    acc[column.id] = Math.min(...values);
                    break;
                case 'max':
                    acc[column.id] = Math.max(...values);
                    break;
                default:
                    acc[column.id] = values.reduce((sum, val) => sum + val, 0);
            }

            return acc;
        }, {} as Record<string, number>);
    }

    /**
     * Create API-ready payload
     */
    static createApiPayload(
        tableStructure: TableStructure,
        options?: {
            groupBy?: string[];
            filters?: Record<string, any>;
            sorting?: Array<{ column: string; direction: 'asc' | 'desc' }>;
        }
    ): ApiTablePayload {
        const payload: ApiTablePayload = {
            structure: tableStructure
        };

        if (options?.groupBy && options.groupBy.length > 0) {
            payload.grouped = this.groupTableData(tableStructure, options.groupBy);
        }

        if (options?.filters) {
            payload.filters = options.filters;
        }

        if (options?.sorting) {
            payload.sorting = options.sorting;
        }

        return payload;
    }

    /**
     * Filter table data based on criteria
     */
    static filterTableData(
        tableStructure: TableStructure,
        filters: Record<string, any>
    ): TableStructure {
        const filteredRows = tableStructure.rows.filter(row => {
            return Object.entries(filters).every(([columnId, filterValue]) => {
                const column = tableStructure.columns.find(col => col.id === columnId);
                if (!column) return true;

                const actualValue = column.fieldType === 'dimension'
                    ? row.dimensions[columnId]
                    : row.measures[columnId];

                return this.matchesFilter(actualValue, filterValue, column.dataType);
            });
        });

        return {
            ...tableStructure,
            rows: filteredRows,
            metadata: {
                ...tableStructure.metadata,
                totalRows: filteredRows.length
            }
        };
    }

    /**
     * Sort table data
     */
    static sortTableData(
        tableStructure: TableStructure,
        sorting: Array<{ column: string; direction: 'asc' | 'desc' }>
    ): TableStructure {
        const sortedRows = [...tableStructure.rows].sort((a, b) => {
            for (const { column, direction } of sorting) {
                const columnDef = tableStructure.columns.find(col => col.id === column);
                if (!columnDef) continue;

                const aValue = columnDef.fieldType === 'dimension'
                    ? a.dimensions[column]
                    : a.measures[column];
                const bValue = columnDef.fieldType === 'dimension'
                    ? b.dimensions[column]
                    : b.measures[column];

                const comparison = this.compareValues(aValue, bValue, columnDef.dataType);

                if (comparison !== 0) {
                    return direction === 'asc' ? comparison : -comparison;
                }
            }
            return 0;
        });

        return {
            ...tableStructure,
            rows: sortedRows
        };
    }

    // Utility methods
    private static getDataLength(dimensions: DimensionField[], measures: MeasureField[]): number {
        return dimensions[0]?.values.length || measures[0]?.values.length || 0;
    }

    private static mapPowerBIDataType(powerBIType: string): 'string' | 'number' | 'date' | 'boolean' {
        switch (powerBIType) {
            case 'date': return 'date';
            case 'numeric': return 'number';
            case 'boolean': return 'boolean';
            default: return 'string';
        }
    }

    private static getFormatType(dataType: string): 'currency' | 'percentage' | 'decimal' | 'integer' | undefined {
        switch (dataType) {
            case 'currency': return 'currency';
            case 'percentage': return 'percentage';
            case 'numeric': return 'decimal';
            default: return undefined;
        }
    }

    private static formatDimensionValue(value: any, dataType: string): any {
        if (value == null) return null;

        switch (dataType) {
            case 'date':
                return new Date(value);
            case 'numeric':
                return Number(value);
            case 'boolean':
                return Boolean(value);
            default:
                return String(value);
        }
    }

    private static formatMeasureValue(value: any): number {
        return Number(value) || 0;
    }

    private static createGroupKey(row: TableDataRow, dimensions: string[]): string {
        return dimensions
            .map(dim => String(row.dimensions[dim]))
            .join('|');
    }

    private static extractGroupValues(row: TableDataRow, dimensions: string[]): Record<string, any> {
        return dimensions.reduce((acc, dim) => {
            acc[dim] = row.dimensions[dim];
            return acc;
        }, {} as Record<string, any>);
    }

    private static calculateTotals(rows: TableDataRow[], tableStructure: TableStructure): Record<string, number> {
        const measureColumns = tableStructure.columns.filter(col => col.fieldType === 'measure');

        return measureColumns.reduce((acc, column) => {
            const values = rows.map(row => row.measures[column.id] || 0);
            acc[column.id] = values.reduce((sum, val) => sum + val, 0);
            return acc;
        }, {} as Record<string, number>);
    }

    private static matchesFilter(actualValue: any, filterValue: any, dataType: string): boolean {
        if (filterValue == null) return true;

        // Implement filtering logic based on data type
        switch (dataType) {
            case 'string':
                return String(actualValue).toLowerCase().includes(String(filterValue).toLowerCase());
            case 'number':
                return Number(actualValue) === Number(filterValue);
            case 'date':
                return new Date(actualValue).getTime() === new Date(filterValue).getTime();
            default:
                return actualValue === filterValue;
        }
    }

    private static compareValues(a: any, b: any, dataType: string): number {
        switch (dataType) {
            case 'number':
                return Number(a) - Number(b);
            case 'date':
                return new Date(a).getTime() - new Date(b).getTime();
            default:
                return String(a).localeCompare(String(b));
        }
    }

    private static simpleHash(str: string): string {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash).toString(16);
    }
}