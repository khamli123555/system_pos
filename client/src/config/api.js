import axios from 'axios';

export const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000'
    : 'https://systempos-production-bacf.up.railway.app';

const API = axios.create({
    baseURL: API_BASE_URL,
});

export default API;
