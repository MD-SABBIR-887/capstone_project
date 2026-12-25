import { useOutletContext } from 'react-router-dom';

/** { counts: { sellers, listings }, reloadCounts } from AdminLayout. */
export function useAdmin() {
  return useOutletContext();
}
