import axios from 'axios';

const api = axios.create({
    baseURL: `http://${window.location.hostname}:8000/clients/`,
    withCredentials: true,
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
    withXSRFToken: true,
});

export default api;