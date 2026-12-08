const STATUS_STYLES = {
  booked: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  'in-transit': 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  'out-for-delivery': 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  delivered: 'bg-green-500/15 text-green-400 border-green-500/30',
  cancelled: 'bg-neutral-500/15 text-neutral-400 border-neutral-500/30',
};

const STATUS_LABELS = {
  booked: 'Booked',
  'in-transit': 'In Transit',
  'out-for-delivery': 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] ||
    'bg-neutral-500/15 text-neutral-400 border-neutral-500/30';

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold tracking-wide ${style}`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
