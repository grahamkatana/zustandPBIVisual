import { useEffect, useCallback } from 'react';
import { DataView } from '../types/powerbi';
import { useDataStore } from '../stores/dataStore';
import { transformPowerBIData } from '../utils/dataTransformers';

export function usePowerBIData(dataView: DataView | null) {
    const {
        setDimensions,
        setMeasures,
        updateDataPoints,
        setLoading,
        setError,
        clearAllData
    } = useDataStore();

    const processDataView = useCallback(async (dv: DataView | null) => {
        console.log('🔄 [Hook] Processing Power BI data view:', dv);

        setLoading(true);
        setError(null);

        try {
            if (!dv || !dv.categorical) {
                console.log('❌ [Hook] No data view or categorical data available');
                clearAllData();
                return;
            }

            // Transform Power BI data
            const { dimensions, measures, totalDataPoints } = await transformPowerBIData(dv);

            console.log('✅ [Hook] Data transformation complete:', {
                dimensions: dimensions.length,
                measures: measures.length,
                totalDataPoints
            });

            // Update Zustand store
            setDimensions(dimensions);
            setMeasures(measures);
            updateDataPoints(totalDataPoints);

        } catch (error) {
            console.error('❌ [Hook] Error processing data view:', error);
            setError(error instanceof Error ? error.message : 'Unknown error occurred');
        } finally {
            setLoading(false);
        }
    }, [setDimensions, setMeasures, updateDataPoints, setLoading, setError, clearAllData]);

    useEffect(() => {
        processDataView(dataView);
    }, [dataView, processDataView]);

    return {
        processDataView
    };
}