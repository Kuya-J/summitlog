export default function Skeleton({ className = '', variant = 'text', width, height, count = 1 }) {
  const baseClasses = 'animate-pulse bg-forest-200 dark:bg-slate-700 rounded'

  const variants = {
    text: 'h-4',
    title: 'h-6 w-3/4',
    avatar: 'h-12 w-12 rounded-full',
    card: 'h-48 w-full rounded-xl',
    image: 'aspect-[4/3] w-full rounded-xl',
    button: 'h-10 w-24 rounded-lg',
    stat: 'h-12 w-24 rounded-lg',
  }

  if (count > 1) {
    return (
      <div className={`space-y-3 ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={`${baseClasses} ${variants[variant]} ${width ? `w-[${width}]` : ''} ${height ? `h-[${height}]` : ''}`} />
        ))}
      </div>
    )
  }

  return (
    <div
      className={`${baseClasses} ${variants[variant]} ${width ? `w-[${width}]` : ''} ${height ? `h-[${height}]` : ''} ${className}`}
    />
  )
}

export { Skeleton }