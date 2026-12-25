import { useContext } from 'react';

import { ShopContext } from './shop-context';

/** { cartCount, syncCart, addItem, isWished, toggleWish, notify, goToLogin, chat: { open, messages, pending, ask, show, hide, clear } } */
export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error('useShop must be used inside <ShopProvider>.');
  return value;
}
