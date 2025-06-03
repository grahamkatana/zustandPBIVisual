import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { DataState, DimensionField, MeasureField } from './types';

export const useDataStore = create<DataState>()(
    subscribeWithSelector((set, get) => ({
        // Initial state
        dimensions: [],
        measures: [],
        totalDataPoints: 0,
        hasData: false,
        lastUpdated: null,
        isLoading: false,
        error: null,

        // Actions
        setDimensions: (dimensions: DimensionField[]) => {
            console.log('🏪 [Zustand] Setting dimensions:', dimensions);
            set({
                dimensions,
                hasData: dimensions.length > 0 || get().measures.length > 0,
                lastUpdated: new Date(),
                error: null
            });
        },

        setMeasures: (measures: MeasureField[]) => {
            console.log('🏪 [Zustand] Setting measures:', measures);
            set({
                measures,
                hasData: get().dimensions.length > 0 || measures.length > 0,
                lastUpdated: new Date(),
                error: null
            });
        },

        addDimension: (dimension: DimensionField) => {
            console.log('🏪 [Zustand] Adding dimension:', dimension.displayName);
            const currentDimensions = get().dimensions;
            const existingIndex = currentDimensions.findIndex(d => d.id === dimension.id);

            if (existingIndex >= 0) {
                // Update existing dimension
                const updatedDimensions = [...currentDimensions];
                updatedDimensions[existingIndex] = dimension;
                set({ dimensions: updatedDimensions, lastUpdated: new Date() });
            } else {
                // Add new dimension
                set({
                    dimensions: [...currentDimensions, dimension],
                    hasData: true,
                    lastUpdated: new Date()
                });
            }
        },

        addMeasure: (measure: MeasureField) => {
            console.log('🏪 [Zustand] Adding measure:', measure.displayName);
            const currentMeasures = get().measures;
            const existingIndex = currentMeasures.findIndex(m => m.id === measure.id);

            if (existingIndex >= 0) {
                // Update existing measure
                const updatedMeasures = [...currentMeasures];
                updatedMeasures[existingIndex] = measure;
                set({ measures: updatedMeasures, lastUpdated: new Date() });
            } else {
                // Add new measure
                set({
                    measures: [...currentMeasures, measure],
                    hasData: true,
                    lastUpdated: new Date()
                });
            }
        },

        removeDimension: (id: string) => {
            console.log('🏪 [Zustand] Removing dimension:', id);
            const updatedDimensions = get().dimensions.filter(d => d.id !== id);
            set({
                dimensions: updatedDimensions,
                hasData: updatedDimensions.length > 0 || get().measures.length > 0,
                lastUpdated: new Date()
            });
        },

        removeMeasure: (id: string) => {
            console.log('🏪 [Zustand] Removing measure:', id);
            const updatedMeasures = get().measures.filter(m => m.id !== id);
            set({
                measures: updatedMeasures,
                hasData: get().dimensions.length > 0 || updatedMeasures.length > 0,
                lastUpdated: new Date()
            });
        },

        updateDataPoints: (count: number) => {
            set({ totalDataPoints: count });
        },

        setLoading: (loading: boolean) => {
            set({ isLoading: loading });
        },

        setError: (error: string | null) => {
            console.log('🏪 [Zustand] Setting error:', error);
            set({ error, isLoading: false });
        },

        clearAllData: () => {
            console.log('🏪 [Zustand] Clearing all data');
            set({
                dimensions: [],
                measures: [],
                totalDataPoints: 0,
                hasData: false,
                lastUpdated: new Date(),
                error: null,
                isLoading: false
            });
        },

        // Selectors
        getDimensionById: (id: string) => {
            return get().dimensions.find(d => d.id === id);
        },

        getMeasureById: (id: string) => {
            return get().measures.find(m => m.id === id);
        },

        getActiveDimensions: () => {
            return get().dimensions.filter(d => d.isActive);
        },

        getActiveMeasures: () => {
            return get().measures.filter(m => m.isActive);
        },

        getDataSummary: () => {
            const state = get();
            return {
                totalDimensions: state.dimensions.length,
                totalMeasures: state.measures.length,
                totalFields: state.dimensions.length + state.measures.length,
                dataPoints: state.totalDataPoints
            };
        }
    }))
);

// Subscribe to data changes for logging
useDataStore.subscribe(
    (state) => state.dimensions,
    (dimensions, previousDimensions) => {
        if (dimensions.length !== previousDimensions.length) {
            console.log('🔔 [Zustand] Dimensions changed:', {
                previous: previousDimensions.length,
                current: dimensions.length,
                difference: dimensions.length - previousDimensions.length
            });
        }
    }
);

useDataStore.subscribe(
    (state) => state.measures,
    (measures, previousMeasures) => {
        if (measures.length !== previousMeasures.length) {
            console.log('🔔 [Zustand] Measures changed:', {
                previous: previousMeasures.length,
                current: measures.length,
                difference: measures.length - previousMeasures.length
            });
        }
    }
);