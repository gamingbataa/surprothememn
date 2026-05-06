import { create } from 'zustand';
import { Template } from '../data/templates';
import { User as FirebaseUser } from 'firebase/auth';

export interface UserProfile {
  email: string;
  role: 'user' | 'admin';
  displayName: string;
  createdAt: string;
}

interface CartItem {
  id: string; // Add random ID for cart
  templateId: string;
  template: Template;
}

interface AppState {
  user: FirebaseUser | null;
  userProfile: UserProfile | null;
  authLoading: boolean;
  cart: CartItem[];
  templates: Template[];
  setUser: (user: FirebaseUser | null, profile: UserProfile | null) => void;
  setAuthLoading: (loading: boolean) => void;
  setTemplates: (templates: Template[]) => void;
  addToCart: (template: Template) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  userProfile: null,
  authLoading: true,
  cart: [],
  templates: [],
  setUser: (user, profile) => set({ user, userProfile: profile }),
  setAuthLoading: (loading) => set({ authLoading: loading }),
  setTemplates: (templates) => set({ templates }),
  addToCart: (template) => set((state) => {
    // Only allow single addition of templates if logic dictates, but we can allow multiple if we want.
    if (state.cart.some(item => item.templateId === template.id)) {
      return state; // Already in cart
    }
    return { cart: [...state.cart, { id: Math.random().toString(), templateId: template.id, template }] };
  }),
  removeFromCart: (cartItemId) => set((state) => ({
    cart: state.cart.filter(item => item.id !== cartItemId)
  })),
  clearCart: () => set({ cart: [] }),
}));

