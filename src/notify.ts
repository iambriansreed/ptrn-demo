import { createContext, useContext } from 'react';

/** Shows a message in the app's one Snackbar. */
export const NotifyContext = createContext<(message: string) => void>(() => {});

export function useNotify() {
    return useContext(NotifyContext);
}
