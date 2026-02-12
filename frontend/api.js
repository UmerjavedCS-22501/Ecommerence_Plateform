const API_BASE_URL = 'http://localhost:8000';

const api = {
    async fetch(endpoint, options = {}) {
        const token = localStorage.getItem('access_token');
        const defaultHeaders = {};
        if (!(options.body instanceof FormData)) {
            defaultHeaders['Content-Type'] = 'application/json';
        }

        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        };

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

            // Check if token expired (401)
            if (response.status === 401 && !endpoint.includes('/user/Login')) {
                localStorage.removeItem('access_token');
                window.location.href = 'login.html';
                return null;
            }

            return response;
        } catch (error) {
            console.error('API Fetch Error:', error);
            throw error;
        }
    },

    async get(endpoint) {
        return this.fetch(endpoint, { method: 'GET' });
    },

    async post(endpoint, data) {
        return this.fetch(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async put(endpoint, data) {
        return this.fetch(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(endpoint) {
        return this.fetch(endpoint, { method: 'DELETE' });
    }
};

export default api;
