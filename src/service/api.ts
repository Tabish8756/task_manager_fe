import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.API_BASE_URL || "http://localhost:3000/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// ─── Request Interceptor ───────────────────────────────────────────────────────
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ─── Response Interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(
    (response) => {
        // any 2xx response comes here — just return it
        return response;
    },
    (error) => {
        const status = error.response?.status;

        if (status === 401) {
            // token expired or invalid — clear storage and redirect to login
            localStorage.removeItem("accessToken");
            window.location.href = "/";
        }

        if (status === 403) {
            // user doesn't have permission
            console.error("Access denied");
        }

        if (status === 500) {
            console.error("Server error, please try again later");
        }

        return Promise.reject(error);
    }
);

export default api;