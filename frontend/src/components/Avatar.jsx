const Avatar = ({ name, className = 'size-16 text-xl' }) => (
  <span
    aria-hidden='true'
    className={`inline-flex shrink-0 items-center justify-center rounded-full bg-orange-100 font-semibold text-orange-800 ${className}`}
  >
    {name.split(' ').map((word) => word[0]).slice(0, 2).join('').toUpperCase()}
  </span>
)

export default Avatar
