import { create } from 'zustand';
import api from '../api/strapi';
import { useAuthStore } from './useAuthStore';

interface FavoritesState {
  favorites: any[];
  toggleFavorite: (product: any) => Promise<void>;
  isFavorite: (productId: number | string) => boolean;
  loadFavorites: () => Promise<void>;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favorites: [],
  
  loadFavorites: async () => {
    const user = useAuthStore.getState().user;
    if (!user) {
      set({ favorites: [] });
      return;
    }
    try {
      const res = await api.get(`/favorites?filters[users_permissions_user]=${user.id}&populate=product.images`);
      const apiFavorites = res.data.data.map((fav: any) => ({
        favId: fav.id, // Store favorite ID for deletion
        ...fav.product // Spread product details so it behaves like a normal product object
      }));
      set({ favorites: apiFavorites });
    } catch (err) {
      console.error('Error loading favorites:', err);
    }
  },

  toggleFavorite: async (product) => {
    const user = useAuthStore.getState().user;
    const isFav = get().isFavorite(product.id || product.documentId);
    
    if (isFav) {
      // Find the favorite object
      const favToRemove = get().favorites.find((p) => p.id === product.id || p.documentId === product.documentId);
      
      // Optimistic update
      set((state) => ({ favorites: state.favorites.filter((p) => p.id !== product.id && p.documentId !== product.documentId) }));
      
      if (user && favToRemove && favToRemove.favId) {
        try {
          await api.delete(`/favorites/${favToRemove.favId}`);
        } catch (err) {
          console.error('Error removing favorite:', err);
          get().loadFavorites(); // Revert on error
        }
      }
    } else {
      // Optimistic update
      set((state) => ({ favorites: [...state.favorites, product] }));
      
      if (user) {
        try {
          const res = await api.post('/favorites', {
            data: {
              users_permissions_user: user.id,
              product: product.id || product.documentId // Strapi accepts ID
            }
          });
          // Update the optimistic entry with the real favId
          set((state) => ({
            favorites: state.favorites.map(p => 
              (p.id === product.id || p.documentId === product.documentId) 
                ? { ...p, favId: res.data.data.id } 
                : p
            )
          }));
        } catch (err) {
          console.error('Error adding favorite:', err);
          get().loadFavorites(); // Revert on error
        }
      }
    }
  },

  isFavorite: (productId) => {
    return get().favorites.some((p) => p.id === productId || p.documentId === productId);
  },
}));
