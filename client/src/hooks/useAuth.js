import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/** Access the authenticated user and auth actions. */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
