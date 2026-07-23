import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

// URL Base de Strapi. Cambiar a la IP de la PC si se prueba en celular físico.
const STRAPI_URL = 'http://127.0.0.1:1337/api';

const api = axios.create({
  baseURL: STRAPI_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el JWT a las peticiones si el usuario está logueado
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().jwt;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const STRAPI_MEDIA_URL = 'http://127.0.0.1:1337';

export const getImageUrl = (image: any, fallback = 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=500') => {
  if (!image) return fallback;
  
  // if it's already a full URL (like unsplash), return it
  if (typeof image === 'string' && image.startsWith('http')) return image;

  // Strapi v4 nested standard format (single)
  if (image.data?.attributes?.url) {
    const url = image.data.attributes.url;
    return url.startsWith('http') ? url : `${STRAPI_MEDIA_URL}${url}`;
  }

  // Strapi v4 nested standard format (array)
  if (image.data && Array.isArray(image.data) && image.data.length > 0 && image.data[0].attributes?.url) {
    const url = image.data[0].attributes.url;
    return url.startsWith('http') ? url : `${STRAPI_MEDIA_URL}${url}`;
  }
  
  // if it's a flattened Strapi media object (single)
  if (image.url) {
    return image.url.startsWith('http') ? image.url : `${STRAPI_MEDIA_URL}${image.url}`;
  }
  
  // if it's a flattened array of Strapi media objects
  if (Array.isArray(image) && image.length > 0 && image[0].url) {
    return image[0].url.startsWith('http') ? image[0].url : `${STRAPI_MEDIA_URL}${image[0].url}`;
  }
  
  return fallback;
};

export default api;
