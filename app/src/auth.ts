import { useEffect, useMemo, useState } from "react";
import type { User } from "firebase/auth";
import { subscribeToAuthState } from "./firebase";

export const ADMIN_EMAIL = "1006326@lcps.org";

export const isAdminEmail = (email?: string | null): boolean => {
  if (!email) {
    return false;
  }

  return email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
};

export const useAuthSession = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const isAdmin = useMemo(() => isAdminEmail(user?.email), [user]);

  return {
    user,
    loading,
    isAdmin,
  };
};
