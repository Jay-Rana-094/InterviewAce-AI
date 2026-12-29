/*
 * fetch() with the stored JWT attached, for the service modules
 * that don't use the shared axios instance (api/axios.js).
 *
 * The server now verifies the token on every user-data route
 * (requireAuth). On 401 the stored auth is cleared and the user
 * is sent to /login, matching the axios response interceptor.
 */

export const clearAuthAndRedirect = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
};

export const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    },
  });

  if (response.status === 401) {
    clearAuthAndRedirect();
  }

  return response;
};
