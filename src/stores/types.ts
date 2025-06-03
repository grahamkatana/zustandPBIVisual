import * as powerbi from "powerbi-visuals-api";

export interface DimensionField {
    id: string;
    displayName: string;
    queryName: string;
    dataType: 'text' | 'numeric' | 'date' | 'boolean';
    values: any[];
    uniqueValues: number;
    uniqueValuesList: any[];
    sampleValues: any[];
    isActive: boolean;
    addedAt: Date;
}

export interface MeasureField {
    id: string;
    displayName: string;
    queryName: string;
    dataType: 'numeric' | 'integer' | 'currency' | 'percentage';
    values: number[];
    aggregation?: string;
    format?: string;
    statistics: {
        min: number;
        max: number;
        sum: number;
        average: number;
        count: number;
    };
    isActive: boolean;
    addedAt: Date;
}

export interface DataState {
    // Data fields
    dimensions: DimensionField[];
    measures: MeasureField[];

    // Metadata
    totalDataPoints: number;
    hasData: boolean;
    lastUpdated: Date | null;
    isLoading: boolean;
    error: string | null;

    // Data management actions
    setDimensions: (dimensions: DimensionField[]) => void;
    setMeasures: (measures: MeasureField[]) => void;
    addDimension: (dimension: DimensionField) => void;
    addMeasure: (measure: MeasureField) => void;
    removeDimension: (id: string) => void;
    removeMeasure: (id: string) => void;
    updateDataPoints: (count: number) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    clearAllData: () => void;

    // Analytics
    getDimensionById: (id: string) => DimensionField | undefined;
    getMeasureById: (id: string) => MeasureField | undefined;
    getActiveDimensions: () => DimensionField[];
    getActiveMeasures: () => MeasureField[];
    getDataSummary: () => {
        totalDimensions: number;
        totalMeasures: number;
        totalFields: number;
        dataPoints: number;
    };
}

export interface NavigationState {
    currentPage: number;
    history: number[];

    // Navigation actions
    navigateToPage: (page: number) => void;
    goBack: () => void;
    goForward: () => void;
    clearHistory: () => void;

    // Navigation queries
    canGoBack: () => boolean;
    canGoForward: () => boolean;
    getPageHistory: () => number[];
}

export interface AppSettings {
    theme: 'light' | 'dark' | 'auto';
    showDetailedLogs: boolean;
    autoRefresh: boolean;
    refreshInterval: number;
}