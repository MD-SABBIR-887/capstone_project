import { useCallback, useEffect, useMemo, useState } from 'react';

import * as authApi from '../api/auth';
import { tokens } from '../api/client';
import { AuthContext } from './auth-context';

/** Keeps the logged-in user (GET auth/me/) for the whole app. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(tokens.access()));

  const refreshUser = useCallback(async () => {
    if (!tokens.access()) {
      setUser(null);
      return null;
    }
    try {
      const me = await authApi.getMe();
      setUser(me);
      return me;
    } catch {
      tokens.clear(); // token expired and could not be refreshed
      setUser(null);
      return null;
    }
  }, []);

  // On start-up: if a token is saved, load the user once (state is only set in the callbacks).
  useEffect(() => {
    if (!tokens.access()) return undefined;
    let active = true;
    authApi
      .getMe()
      .then((me) => { if (active) setUser(me); })
      .catch(() => { tokens.clear(); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      refreshUser,
      login: async (email, password) => {
        await authApi.login(email, password);
        return refreshUser();
      },
      loginWithGoogle: async (googleToken) => {
        await authApi.loginWithGoogle(googleToken);
        return refreshUser();
      },
      logout: async () => {
        await authApi.logout();
        setUser(null);
      },
    }),
    [user, loading, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
