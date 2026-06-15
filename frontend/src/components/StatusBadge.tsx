import type { BookingStatus } from '../types';
import { BOOKING_STATUS_LABELS } from '../lib/format';

const styles: Record<BookingStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {BOOKING_STATUS_LABELS[status]}
    </span>
  );
}
