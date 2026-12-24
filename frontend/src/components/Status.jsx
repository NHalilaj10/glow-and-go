// Shown in place of a list while it loads, fails or is empty.
const Status = ({ error, loading, children }) => (
  <p role={error ? 'alert' : 'status'} className={`py-10 text-center ${error ? 'text-red-700' : 'text-gray-600'}`}>
    {error || (loading ? 'Loading…' : children)}
  </p>
)

export default Status
