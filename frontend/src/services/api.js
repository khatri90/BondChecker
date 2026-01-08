const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

let authToken = null;

const getHeaders = () => {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) headers['Authorization'] = `Token ${authToken}`;
    return headers;
};

export const api = {
    setToken: (token) => { authToken = token; },

    // Auth
    login: async (credentials) => {
        const response = await fetch(`${API_BASE_URL}/auth/login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials),
        });
        if (!response.ok) throw new Error('Login failed');
        return response.json();
    },

    register: async (userData) => {
        const response = await fetch(`${API_BASE_URL}/auth/register/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        });
        if (!response.ok) throw new Error('Registration failed');
        return response.json();
    },

    // Bond Management
    getBonds: async () => {
        const response = await fetch(`${API_BASE_URL}/bonds/`, { headers: getHeaders() });
        if (!response.ok) throw new Error('Failed to fetch bonds');
        return response.json();
    },

    addBond: async (bondData) => {
        const response = await fetch(`${API_BASE_URL}/bonds/`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(bondData),
        });
        if (!response.ok) throw new Error('Failed to add bond');
        return response.json();
    },

    deleteBond: async (id) => {
        const response = await fetch(`${API_BASE_URL}/bonds/${id}/`, {
            method: 'DELETE',
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to delete bond');
        return true;
    },

    // Results (Public)
    checkResults: async (numbers) => {
        const response = await fetch(`${API_BASE_URL}/results/check/?numbers=${encodeURIComponent(numbers)}`, {
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to check results');
        return response.json();
    },

    // History (Authenticated)
    getHistory: async () => {
        const response = await fetch(`${API_BASE_URL}/history/`, { headers: getHeaders() });
        if (!response.ok) throw new Error('Failed to fetch history');
        return response.json();
    },

    deleteHistoryItem: async (id) => {
        const response = await fetch(`${API_BASE_URL}/history/${id}/`, {
            method: 'DELETE',
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to delete history item');
        return true;
    },

    clearHistory: async () => {
        const response = await fetch(`${API_BASE_URL}/history/clear/`, {
            method: 'DELETE',
            headers: getHeaders(),
        });
        if (!response.ok) throw new Error('Failed to clear history');
        return response.json();
    },

    // Util
    seedData: async () => {
        await fetch(`${API_BASE_URL}/results/seed_mock_data/`, { method: 'POST' });
    }
};
