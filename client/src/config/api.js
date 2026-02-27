import axios from 'axios';

export const API_BASE_URL = 'https://systempos-production-bacf.up.railway.app';

const API = axios.create({
    baseURL: API_BASE_URL,
});

export default API;
