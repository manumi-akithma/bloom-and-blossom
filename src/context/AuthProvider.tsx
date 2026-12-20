import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { AuthContext } from "./AuthContext";
import type { AuthUser } from "./AuthContext";

const API_URL = "/api/auth";

async function authRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(
    `${API_URL}${path}`,
    {
      ...options,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Something went wrong"
    );
  }

  return data as T;
}

function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [sessionError, setSessionError] =
    useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        const response = await fetch(
          `${API_URL}/me`,
          {
            credentials: "same-origin",
            signal: controller.signal,
          }
        );

        if (response.status === 401) {
          setUser(null);
          return;
        }

        if (!response.ok) {
          throw new Error(
            "Unable to check session"
          );
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setUser(data.user);
        }
      } catch {
        if (!controller.signal.aborted) {
          setSessionError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void checkSession();

    return () => controller.abort();
  }, []);

  async function login(
    email: string,
    password: string
  ) {
    const data = await authRequest<{
      user: AuthUser;
    }>("/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
      }),
    });

    setUser(data.user);
  }

  async function register(
    name: string,
    email: string,
    password: string
  ) {
    await authRequest("/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });
  }

  async function logout() {
    await authRequest("/logout", {
      method: "POST",
    });

    setUser(null);
  }

  if (loading) {
    return <p>Loading Bloom & Blossom...</p>;
  }

  if (sessionError) {
    return (
      <div>
        <p>Unable to connect to the server.</p>
        <button
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;