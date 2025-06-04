import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface Route {
    id: string;
    path: string;
    name: string;
    icon: string;
    description: string;
    component: string;
    requiresData?: boolean;
}

export interface NavigationHistory {
    route: string;
    timestamp: Date;
    params?: Record<string, any>;
}

export interface RouterState {
    // Current state
    currentRoute: string;
    previousRoute: string | null;
    isNavigating: boolean;

    // Route definitions
    routes: Route[];

    // Navigation history
    history: NavigationHistory[];
    historyIndex: number;

    // Route parameters and data
    routeParams: Record<string, any>;
    routeData: Record<string, any>;

    // Actions
    navigateTo: (route: string, params?: Record<string, any>) => void;
    goBack: () => void;
    goForward: () => void;
    setRouteData: (route: string, data: any) => void;
    clearHistory: () => void;

    // Selectors
    getCurrentRoute: () => Route | null;
    canGoBack: () => boolean;
    canGoForward: () => boolean;
    getRouteByPath: (path: string) => Route | null;
    getNavigationHistory: () => NavigationHistory[];
}

// Define available routes
const defaultRoutes: Route[] = [
    {
        id: 'home',
        path: '/',
        name: 'Home',
        icon: '🏠',
        description: 'App overview and getting started',
        component: 'HomePage'
    },
    {
        id: 'measures',
        path: '/measures',
        name: 'Measures',
        icon: '📈',
        description: 'Analyze numeric measures and statistics',
        component: 'MeasuresPage',
        requiresData: true
    },
    {
        id: 'dimensions',
        path: '/dimensions',
        name: 'Dimensions',
        icon: '📋',
        description: 'Explore categorical dimensions and distributions',
        component: 'DimensionsPage',
        requiresData: true
    },
    {
        id: 'analytics',
        path: '/analytics',
        name: 'Analytics',
        icon: '🔍',
        description: 'Tabular data exploration and filtering',
        component: 'TableAnalysisPage',
        requiresData: true
    }
];

export const useRouterStore = create<RouterState>()(
    subscribeWithSelector((set, get) => ({
        // Initial state
        currentRoute: 'home',
        previousRoute: null,
        isNavigating: false,
        routes: defaultRoutes,
        history: [{ route: 'home', timestamp: new Date() }],
        historyIndex: 0,
        routeParams: {},
        routeData: {},

        // Navigation actions
        navigateTo: (route: string, params = {}) => {
            console.log(`🧭 [Router] Navigating to: ${route}`, params);

            const state = get();
            const targetRoute = state.routes.find(r => r.id === route);

            if (!targetRoute) {
                console.warn(`⚠️ [Router] Route not found: ${route}`);
                return;
            }

            // Don't navigate if already on the same route
            if (state.currentRoute === route && Object.keys(params).length === 0) {
                console.log(`🧭 [Router] Already on route: ${route}`);
                return;
            }

            set({ isNavigating: true });

            // Add to history
            const newHistoryEntry: NavigationHistory = {
                route,
                timestamp: new Date(),
                params
            };

            // Trim future history if we're not at the end
            const newHistory = [...state.history.slice(0, state.historyIndex + 1), newHistoryEntry];

            set({
                previousRoute: state.currentRoute,
                currentRoute: route,
                routeParams: { ...state.routeParams, [route]: params },
                history: newHistory,
                historyIndex: newHistory.length - 1,
                isNavigating: false
            });

            console.log(`✅ [Router] Navigation complete: ${route}`);
        },

        goBack: () => {
            const state = get();
            if (state.canGoBack()) {
                const newIndex = state.historyIndex - 1;
                const targetEntry = state.history[newIndex];

                console.log(`🧭 [Router] Going back to: ${targetEntry.route}`);

                set({
                    currentRoute: targetEntry.route,
                    previousRoute: state.currentRoute,
                    historyIndex: newIndex,
                    routeParams: { ...state.routeParams, [targetEntry.route]: targetEntry.params || {} }
                });
            }
        },

        goForward: () => {
            const state = get();
            if (state.canGoForward()) {
                const newIndex = state.historyIndex + 1;
                const targetEntry = state.history[newIndex];

                console.log(`🧭 [Router] Going forward to: ${targetEntry.route}`);

                set({
                    currentRoute: targetEntry.route,
                    previousRoute: state.currentRoute,
                    historyIndex: newIndex,
                    routeParams: { ...state.routeParams, [targetEntry.route]: targetEntry.params || {} }
                });
            }
        },

        setRouteData: (route: string, data: any) => {
            console.log(`🧭 [Router] Setting data for route: ${route}`, data);
            set((state) => ({
                routeData: { ...state.routeData, [route]: data }
            }));
        },

        clearHistory: () => {
            console.log('🧭 [Router] Clearing navigation history');
            set({
                history: [{ route: get().currentRoute, timestamp: new Date() }],
                historyIndex: 0
            });
        },

        // Selectors
        getCurrentRoute: () => {
            const state = get();
            return state.routes.find(r => r.id === state.currentRoute) || null;
        },

        canGoBack: () => {
            return get().historyIndex > 0;
        },

        canGoForward: () => {
            const state = get();
            return state.historyIndex < state.history.length - 1;
        },

        getRouteByPath: (path: string) => {
            return get().routes.find(r => r.path === path) || null;
        },

        getNavigationHistory: () => {
            return get().history;
        }
    }))
);

// Subscribe to route changes for logging
useRouterStore.subscribe(
    (state) => state.currentRoute,
    (currentRoute, previousRoute) => {
        console.log(`🔔 [Router] Route changed: ${previousRoute} → ${currentRoute}`);
    }
);