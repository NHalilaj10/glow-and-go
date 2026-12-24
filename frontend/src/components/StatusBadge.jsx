const styles = {
  booked: 'bg-orange-100 text-orange-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-200 text-gray-700',
}

const StatusBadge = ({ appointment: { status, paid, refunded } }) => (
  <span className='flex flex-wrap gap-1 text-xs font-medium'>
    <span className={`rounded-full px-2.5 py-1 capitalize ${styles[status]}`}>{status}</span>
    {paid && (
      <span className='rounded-full bg-green-100 px-2.5 py-1 text-green-800'>{refunded ? 'Refunded' : 'Paid'}</span>
    )}
  </span>
)

export default StatusBadge
