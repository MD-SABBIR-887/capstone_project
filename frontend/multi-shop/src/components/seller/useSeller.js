import { useOutletContext } from 'react-router-dom';

/** { store, reloadStore, approved, toShip, reloadBadge } from SellerLayout. */
export function useSeller() {
  return useOutletContext();
}
