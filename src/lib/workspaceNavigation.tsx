import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export type OperationsScreen = 'overview' | 'zones' | 'registrations' | 'institutions' | 'gates' |
  'shirdi-plan' | 'parking' | 'events' | 'parisar' | 'medical' | 'analytics' | 'governance' | 'graph' | 'single' | 'area-monitor';
export type WorkspaceRoute = {
  workspace: 'selection' | 'operations' | 'visitor';
  screen: OperationsScreen;
};

const selection: WorkspaceRoute = { workspace: 'selection', screen: 'overview' };
interface Navigation {
  route: WorkspaceRoute;
  navigate: (route: WorkspaceRoute) => void;
  reset: () => void;
}
const NavigationContext = createContext<Navigation>({ route: selection, navigate: () => {}, reset: () => {} });

export function WorkspaceNavigationProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<WorkspaceRoute>(selection);
  const session = useRef(0);
  const write = useCallback((next: WorkspaceRoute, replace: boolean) => {
    const state = { ...window.history.state, technosangamRoute: next, technosangamNavigationSession: session.current };
    if (replace) window.history.replaceState(state, '');
    else window.history.pushState(state, '');
    setRoute(next);
  }, []);
  const navigate = useCallback((next: WorkspaceRoute) => write(next, false), [write]);
  const reset = useCallback(() => {
    session.current += 1;
    write(selection, true);
  }, [write]);
  useEffect(() => {
    const onPop = (event: PopStateEvent) => {
      const next = event.state?.technosangamRoute as WorkspaceRoute | undefined;
      if (next && event.state.technosangamNavigationSession !== session.current) {
        window.history.replaceState({ ...event.state, technosangamRoute: selection, technosangamNavigationSession: session.current }, '');
        setRoute(selection);
        return;
      }
      if (next && ['selection', 'operations', 'visitor'].includes(next.workspace)) setRoute(next);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return <NavigationContext.Provider value={{ route, navigate, reset }}>{children}</NavigationContext.Provider>;
}

export const useWorkspaceNavigation = () => useContext(NavigationContext);
