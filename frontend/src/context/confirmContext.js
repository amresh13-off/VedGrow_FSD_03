import { createContext } from 'react';

/**
 * ConfirmContext value: `{ confirm({ title, message, danger, confirmLabel, cancelLabel }) -> Promise<boolean>, dialog, resolve }`
 */
export const ConfirmContext = createContext(null);
