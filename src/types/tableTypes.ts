export interface TableDataRow {
    id: string;
    dimensions: Record<string, any>;
    measures: Record<string, number>;
    metadata?: {
        rowIndex: number;
        timestamp?: Date;
        isAggregated?: boolean;
    };
}

export interface TableColumn {
    id: string;
    key: string;
    displayName: string;
    dataType: 'string' | 'number' | 'date' | 'boolean';
    fieldType: 'dimension' | 'measure';
    formatType?: 'currency' | 'percentage' | 'decimal' | 'integer';
    aggregationType?: 'sum' | 'avg' | 'count' | 'min' | 'max';
}

export interface TableStructure {
    columns: TableColumn[];
    rows: TableDataRow[];
    metadata: {
        totalRows: number;
        dimensionCount: number;
        measureCount: number;
        generatedAt: Date;
        dataHash: string;
    };
}

export interface GroupedTableData {
    groupByDimensions: string[];
    groups: Array<{
        groupKey: string;
        groupValues: Record<string, any>;
        aggregatedMeasures: Record<string, number>;
        rowCount: number;
        rows: TableDataRow[];
    }>;
    totals: Record<string, number>;
}

export interface ApiTablePayload {
    structure: TableStructure;
    grouped?: GroupedTableData;
    filters?: Record<string, any>;
    sorting?: Array<{
        column: string;
        direction: 'asc' | 'desc';
    }>;
}