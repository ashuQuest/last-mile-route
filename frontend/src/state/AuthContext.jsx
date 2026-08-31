import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import axios from "axios";

const AuthContext = createContext(null);

// Hook to access auth state anywhere in the app
export const useAuth = () => useContext(AuthContext);

const TOKEN_KEY = "lmd_token";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    return storedToken || null;
  });
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Create axios instance for API calls (only once)
  const api = useMemo(() => axios.create({
    baseURL: "/api"
  }), []);

  // Set up axios interceptor to always use current token from localStorage
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use((config) => {
      const currentToken = localStorage.getItem(TOKEN_KEY);
      if (currentToken) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${currentToken}`;
      } else {
        // Remove auth header if no token
        delete config.headers?.Authorization;
      }
      return config;
    });

    // Also set up interceptor for api instance
    const apiRequestInterceptor = api.interceptors.request.use((config) => {
      const currentToken = localStorage.getItem(TOKEN_KEY);
      if (currentToken) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${currentToken}`;
      } else {
        // Remove auth header if no token
        delete config.headers?.Authorization;
      }
      return config;
    });

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      api.interceptors.request.eject(apiRequestInterceptor);
    };
  }, []);

  // Fetch user profile on mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      
      if (!storedToken) {
        setUser(null);
        setToken(null);
        setLoading(false);
        setInitialized(true);
        return;
      }

      try {
        setLoading(true);
        const res = await axios.get("/api/users/me", {
          headers: { Authorization: `Bearer ${storedToken}` }
        });
        setUser(res.data);
        setToken(storedToken);
      } catch (e) {
        console.error("Failed to fetch user profile", e);
        // Token is invalid, clear everything
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    };

    fetchUserProfile();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      // Clear any previous auth data
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);

      const res = await axios.post("/api/auth/login", { email, password });
      const newToken = res.data.token;
      
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
      setUser(res.data.user);
      
      return { success: true };
    } catch (e) {
      console.error("Login failed", e);
      // Ensure everything is cleared on failed login
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);
      return { success: false, message: e.response?.data?.message || "Login failed" };
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      // Clear any previous auth data
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);

      const res = await axios.post("/api/auth/register", payload);
      const newToken = res.data.token;
      
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
      setUser(res.data.user);
      
      return { success: true };
    } catch (e) {
      console.error("Register failed", e);
      // Ensure everything is cleared on failed register
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);
      return { success: false, message: e.response?.data?.message || "Register failed" };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // Clear everything
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    
    // Clear any cached axios requests
    // Force page reload to clear all component state
    window.location.href = "/";
  };

  const value = { 
    user, 
    token, 
    loading: loading || !initialized, 
    login, 
    register, 
    logout,
    initialized,
    api
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};


