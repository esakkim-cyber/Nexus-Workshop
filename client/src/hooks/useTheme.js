import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';

/** Access the current theme and toggle it. */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
