import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000/api/v1",
    withCredentials: true,
});

// Agrega el access token en cada petición
api.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;

});

// Refresca el token automáticamente
api.interceptors.response.use(

    (response) => response,

    async (error) => {

        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("/auth/login")
        ) {

            originalRequest._retry = true;

            try {

                const response = await axios.post(

                    "http://localhost:3000/api/v1/auth/refresh",

                    {},

                    {

                        withCredentials: true,

                    }

                );

                localStorage.setItem(

                    "token",

                    response.data.accessToken

                );

                originalRequest.headers.Authorization =
                    `Bearer ${response.data.accessToken}`;

                return api(originalRequest);

            } catch {

                localStorage.removeItem("token");

                window.location.href = "/";

            }

        }

        return Promise.reject(error);

    }

);

export default api;