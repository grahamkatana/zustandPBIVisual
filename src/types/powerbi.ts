import powerbi from "powerbi-visuals-api";

// Re-export types for easier use
export type DataView = powerbi.DataView;
export type DataViewCategorical = powerbi.DataViewCategorical;
export type DataViewMetadata = powerbi.DataViewMetadata;
export type DataViewCategoryColumn = powerbi.DataViewCategoryColumn;
export type DataViewValueColumn = powerbi.DataViewValueColumn;
export type ValueTypeDescriptor = powerbi.ValueTypeDescriptor;
export type IViewport = powerbi.IViewport;
export type VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
export type VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;

export interface PowerBIVisualProps {
    data?: DataView | null;
    viewport: IViewport;
    onDataDetected?: (data: any) => void;
}