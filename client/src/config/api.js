import axios from 'axios';

const isDev = import.meta.env.DEV;
export const API_BASE_URL = isDev ? 'http://localhost:5000' : 'https://systempos-production-bacf.up.railway.app';

const API = axios.create({
    baseURL: API_BASE_URL,
});

export default API;
