import { ORDER_STATUS_LABELS } from '../../constant';
import Icon from '../ui/Icon';

const STEPS = ['placed', 'processing', 'shipped', 'delivered']; // the normal path, shown as a progress line
const STEP_OF = { pending_payment: -1, paid: 0, confirmed: 0, processing: 1, shipped: 2, delivered: 3, completed: 3 };

/** Progress line for one seller's part of an order (orders/track/ and orders/{number}/). */
export default function OrderProgress({ status }) {
  if (status === 'cancelled' || status === 'refunded') {
    return <p className="track-part__stopped">{ORDER_STATUS_LABELS[status]}</p>;
  }
  if (status === 'pending_payment') {
    return <p className="track-part__waiting">Waiting for payment</p>;
  }
  const at = STEP_OF[status] ?? -1;
  return (
    <ol className="progress" aria-label={`Status: ${ORDER_STATUS_LABELS[status] || status}`}>
      {STEPS.map((step, i) => (
        <li key={step} className={`progress__step${i <= at ? ' progress__step--done' : ''}${i === at ? ' progress__step--now' : ''}`}>
          <span className="progress__dot">{i <= at && <Icon name="check" size={14} strokeWidth={3} />}</span>
          <span className="progress__label">{step === 'placed' ? 'Placed' : ORDER_STATUS_LABELS[step]}</span>
        </li>
      ))}
    </ol>
  );
}
