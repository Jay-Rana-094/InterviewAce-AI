import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

/*
 * Read the stored session defensively (Ponytail audit #9): a
 * corrupted localStorage entry used to white-screen the app at
 * JSON.parse, and an expired token left the UI "logged in"
 * until the first API call 401'd. Now: unparseable user, missing
 * token, or a JWT whose exp has passed all mean logged out
 * (and the stale entries are cleared). The exp claim is only
 * decoded, not verified — the server verifies the signature on
 * every request; this is purely honest UI state.
 */
const readStoredSession = () => {
  try {
    const token = localStorage.getItem("token");
    const rawUser = localStorage.getItem("user");
    if (!token || !rawUser) return null;

    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    if (
      typeof payload.exp === "number" &&
      payload.exp * 1000 <= Date.now()
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }

    const user = JSON.parse(rawUser);
    return user && typeof user === "object" ? user : null;
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredSession);

  const loginUser = ({ token, user }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
  };

  const logoutUser = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loginUser,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);