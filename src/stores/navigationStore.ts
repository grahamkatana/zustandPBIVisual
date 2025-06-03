import { create } from 'zustand';
import { NavigationState } from './types';

export const useNavigationStore = create<NavigationState>((set, get) => ({
    currentPage: 0,
    history: [0],

    navigateToPage: (page: number) => {
        console.log(`🧭 [Zustand] Navigating to page ${page}`);
        const currentHistory = get().history;
        set({
            currentPage: page,
            history: [...currentHistory, page]
        });
    },

    goBack: () => {
        const currentHistory = get().history;
        if (currentHistory.length > 1) {
            const newHistory = currentHistory.slice(0, -1);
            const previousPage = newHistory[newHistory.length - 1];
            console.log(`🧭 [Zustand] Going back to page ${previousPage}`);
            set({
                currentPage: previousPage,
                history: newHistory
            });
        }
    },

    goForward: () => {
        // Implementation for forward navigation if needed
        console.log('🧭 [Zustand] Forward navigation not implemented');
    },

    clearHistory: () => {
        console.log('🧭 [Zustand] Clearing navigation history');
        set({
            currentPage: 0,
            history: [0]
        });
    },

    canGoBack: () => {
        return get().history.length > 1;
    },

    canGoForward: () => {
        // Implementation for forward check if needed
        return false;
    },

    getPageHistory: () => {
        return get().history;
    }
}));