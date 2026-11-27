import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",
});

// ========================================
// REQUEST INTERCEPTOR
//
// - JWT automatically attach karta hai
// - Normal objects => application/json
// - FormData => browser automatically
//   multipart/form-data + boundary set karega
// ========================================

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem(
        "token"
      );

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    // IMPORTANT:
    // FormData ke liye Content-Type manually
    // set nahi karna. Browser boundary banayega.

    if (
      config.data instanceof
      FormData
    ) {
      delete config.headers[
        "Content-Type"
      ];
    } else {
      config.headers[
        "Content-Type"
      ] =
        "application/json";
    }

    return config;
  },

  (error) =>
    Promise.reject(error)
);

export default api;