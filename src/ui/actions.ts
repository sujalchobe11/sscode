'use client';
import { createContext, useContext } from 'react';

// Pages with local project panels (the homepage) can connect the shared chrome
// to them without changing the navigation behaviour of the rest of the site.
export interface ChromeActions {
  start?: () => void;
  pay?: () => void;
}
export const ChromeActionsContext = createContext<ChromeActions>({});
export const useChromeActions = () => useContext(ChromeActionsContext);
