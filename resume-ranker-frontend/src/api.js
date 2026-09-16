const API_URL = "http://localhost:8080";

export const apiFetch = async (endpoint, options = {}) => {
  // ==========================================
  // GET JWT TOKEN
  // ==========================================

  const token = localStorage.getItem("token");


  // ==========================================
  // PREPARE HEADERS
  // ==========================================

  const headers = {
    ...options.headers,
  };


  // ==========================================
  // ADD JWT TOKEN AUTOMATICALLY
  // ==========================================

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }


  // ==========================================
  // MAKE API REQUEST
  // ==========================================

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );


  // ==========================================
  // HANDLE EXPIRED / INVALID JWT
  // ==========================================

  if (response.status === 401) {

    console.warn(
      "Session expired or unauthorized. Please login again."
    );


    // Clear stored authentication data

    localStorage.removeItem("token");

    localStorage.removeItem("name");

    localStorage.removeItem("email");

    localStorage.removeItem("role");


    // Prevent unnecessary redirect loop

    if (
      window.location.pathname !== "/login"
    ) {

      window.location.href = "/login";

    }

  }


  // ==========================================
  // RETURN RESPONSE
  // ==========================================

  return response;
};