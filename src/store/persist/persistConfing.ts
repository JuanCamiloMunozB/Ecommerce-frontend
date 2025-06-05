import storage from 'redux-persist/lib/storage';
import type { PersistConfig } from 'redux-persist';

export const persistConfig: PersistConfig<any> = {
  key: 'tulios-store',
  storage,
  whitelist: ['user', 'cart', 'notifications'], // Persistir notifications también
  blacklist: ['products', 'orders'], // Excluir products y orders (se cargan del servidor)
  version: 1,
};