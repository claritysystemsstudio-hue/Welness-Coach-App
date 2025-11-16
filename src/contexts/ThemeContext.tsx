import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { Appearance, ColorSchemeName } from 'react-native';
import { AppTheme, darkTheme, lightTheme } from '../theme';

export type ThemeContextValue = {
  theme: AppTheme;
  colorScheme: 'light' | 'dark';
  toggleTheme: () => void;
  setScheme: (scheme: 'light' | 'dark') => void;
};

export const ThemeContext = createContext<ThemeContextValue>({
  theme: lightTheme,
  colorScheme: 'light',
  toggleTheme: () => {},
  setScheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme: ColorSchemeName = Appearance.getColorScheme();
  const initialScheme: 'light' | 'dark' = (systemScheme ?? 'light') === 'dark' ? 'dark' : 'light';

  const [scheme, setSchemeState] = useState<'light' | 'dark'>(initialScheme);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      if (!colorScheme) return;
      setSchemeState(colorScheme === 'dark' ? 'dark' : 'light');
    });
    return () => sub.remove();
  }, []);

  const setScheme = useCallback((s: 'light' | 'dark') => setSchemeState(s), []);
  const toggleTheme = useCallback(() => setSchemeState((p) => (p === 'light' ? 'dark' : 'light')), []);

  const theme = useMemo<AppTheme>(() => (scheme === 'dark' ? darkTheme : lightTheme), [scheme]);

  const value = useMemo(() => ({ theme, colorScheme: scheme, toggleTheme, setScheme }), [theme, scheme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => React.useContext(ThemeContext);
