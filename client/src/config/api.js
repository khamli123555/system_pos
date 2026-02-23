import axios from 'axios';

const API = axios.create({
    baseURL: 'https://systempos-production-bacf.up.railway.app/',
});

export default API;
