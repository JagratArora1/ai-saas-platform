import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// False during server rendering and hydration, true once running in the
// browser. Replaces the useState + useEffect "mounted" pattern, which React 19's
// lint rules flag (react-hooks/set-state-in-effect).
export const useIsClient = () =>
    useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
