import { useContext } from 'react';

import { AuthContext } from './auth-context';

/** { user, loading, login, loginWithGoogle, logout, refreshUser } */
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>.');
  return value;
}
