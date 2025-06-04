import { useRouterStore } from '../stores/routerStore';

// Convenience hooks for easier router usage
export const useRouter = () => {
    const { navigateTo, goBack, goForward, currentRoute } = useRouterStore();

    return {
        push: navigateTo,
        back: goBack,
        forward: goForward,
        currentRoute
    };
};

export const useCurrentRoute = () => {
    return useRouterStore(state => state.getCurrentRoute());
};

export const useNavigationHistory = () => {
    return useRouterStore(state => state.getNavigationHistory());
};