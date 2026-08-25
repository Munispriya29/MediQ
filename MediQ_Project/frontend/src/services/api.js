import axios from 'axios';

const api = axios.create({
    baseURL: 'https://mediq-live.onrender.com/api',
});

export default api;
