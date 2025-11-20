import axios from "axios";

// Utilisation d'une variable d'environnement pour l'URL de base
const baseURL ="http://localhost:8000/api/";

const API = axios.create({
  baseURL,
});

// Intercepteur pour ajouter le token d'authentification JWT
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur de réponse pour gérer les erreurs 401 (non autorisé)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default API;
