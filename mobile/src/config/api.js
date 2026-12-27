import axios from 'axios';

// Default to EXPO_PUBLIC_API_URL if set, otherwise fallback to production URL
export let API_BASE_URL =
    process.env.EXPO_PUBLIC_API_URL || 'https://systempos-production-bacf.up.railway.app';

const API = axios.create({
    baseURL: API_BASE_URL,
    timeout: 8000,
});

// Helper to update base URL dynamically
export const setServerHost = (ipOrDomain) => {
    if (!ipOrDomain) return;
    let url = ipOrDomain;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = `http://${ipOrDomain}`;
    }
    // Append default dev port if it's just an IP without port
    if (ipOrDomain.match(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/)) {
        url = `http://${ipOrDomain}:5000`;
    }
    API_BASE_URL = url;
    API.defaults.baseURL = url;
    console.log("Server host updated to:", url);
};

export default API;
