import storage from 'redux-persist/lib/storage';
import type { PersistConfig } from 'redux-persist';

interface PersistedState {
  user: any;
  products: any;
  cart: any;
  orders: any;
}

export const persistConfig: PersistConfig<PersistedState> = {
  key: 'tulios-store',
  storage,
  whitelist: ['user', 'cart'], // Solo persistir user y cart
  blacklist: ['products', 'orders'], // Excluir products y orders (se cargan del servidor)
  version: 1,
};