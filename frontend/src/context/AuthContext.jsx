import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api, refreshSession, setAccessToken } from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const isAuthenticated = Boolean(user);

  const fetchMe = useCallback(async () => {
    const { data } = await api.get("/users/me");
    setUser(data.user);
    return data.user;
  }, []);

  const bootstrap = useCallback(async () => {
    try {
      const refreshed = await refreshSession();
      setUser(refreshed.user);
      await fetchMe();
    } catch {
      setAccessToken(null);
      setUser(null);
    } finally {
      setIsBootstrapping(false);
    }
  }, [fetchMe]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const signup = async (payload) => {
    const { data } = await api.post("/auth/signup", payload);
    return data;
  };

  const login = async (payload) => {
    const { data } = await api.post("/auth/login", payload);
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const verifyEmail = async (payload) => {
    const { data } = await api.post("/auth/verify-email", payload);
    return data;
  };

  const forgotPassword = async (payload) => {
    const { data } = await api.post("/auth/forgot-password", payload);
    return data;
  };

  const resetPassword = async (payload) => {
    const { data } = await api.post("/auth/reset-password", payload);
    return data;
  };

  const updateProfile = async (payload) => {
    const { data } = await api.patch("/users/me", payload);
    setUser(data.user);
    toast.success("Profile updated");
    return data.user;
  };

  const changePassword = async (payload) => {
    const { data } = await api.post("/users/change-password", payload);
    toast.success(data.message || "Password changed");
    return data;
  };

  const listSessions = async () => {
    const { data } = await api.get("/users/sessions");
    return data.sessions;
  };

  const revokeSession = async (id) => {
    const { data } = await api.delete(`/users/sessions/${id}`);
    toast.success(data.message || "Session revoked");
    return data;
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isBootstrapping,
      signup,
      login,
      logout,
      verifyEmail,
      forgotPassword,
      resetPassword,
      fetchMe,
      updateProfile,
      changePassword,
      listSessions,
      revokeSession,
    }),
    [user, isAuthenticated, isBootstrapping, fetchMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
