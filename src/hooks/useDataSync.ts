import { useEffect } from 'react';
import { useDataStore } from '../stores/dataStore';

export function useDataSync() {
    const {
        dimensions,
        measures,
        hasData,
        isLoading,
        error,
        getDataSummary
    } = useDataStore();

    // Log data changes to console
    useEffect(() => {
        if (hasData) {
            const summary = getDataSummary();
            console.log('📊 [DataSync] Current data state:', {
                summary,
                dimensions: dimensions.map(d => ({
                    name: d.displayName,
                    type: d.dataType,
                    uniqueValues: d.uniqueValues
                })),
                measures: measures.map(m => ({
                    name: m.displayName,
                    type: m.dataType,
                    stats: m.statistics
                }))
            });
        }
    }, [dimensions, measures, hasData, getDataSummary]);

    // Log loading state changes
    useEffect(() => {
        console.log('⏳ [DataSync] Loading state changed:', isLoading);
    }, [isLoading]);

    // Log error changes
    useEffect(() => {
        if (error) {
            console.error('❌ [DataSync] Error state changed:', error);
        }
    }, [error]);

    return {
        dimensions,
        measures,
        hasData,
        isLoading,
        error,
        summary: getDataSummary()
    };
}