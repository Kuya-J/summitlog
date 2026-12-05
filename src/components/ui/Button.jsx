import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'

const Button = forwardRef(
  ({ children, variant = 'primary', size = 'md', disabled, loading, className = '', ...props }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'

    const variantClasses = {
      primary:
        'bg-forest-700 text-white hover:bg-forest-800 focus-visible:ring-forest-600 shadow-md shadow-forest-900/20 dark:bg-sunrise-500 dark:hover:bg-sunrise-400 dark:focus-visible:ring-sunrise-400 dark:shadow-sunrise-500/25',
      secondary:
        'bg-sunrise-500 text-white hover:bg-sunrise-600 focus-visible:ring-sunrise-500 shadow-md shadow-sunrise-500/20 dark:bg-forest-600 dark:hover:bg-forest-500 dark:focus-visible:ring-forest-400',
      outline:
        'border-2 border-forest-700 text-forest-800 hover:bg-forest-50 focus-visible:ring-forest-600 dark:border-sunrise-400/75 dark:text-sunrise-300 dark:hover:bg-sunrise-500/10 dark:focus-visible:ring-sunrise-400',
      ghost:
        'text-forest-800 hover:bg-forest-100/80 focus-visible:ring-forest-500 dark:text-slate-300 dark:hover:bg-slate-800',
      danger:
        'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500 shadow-md shadow-red-600/25',
    }

    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-6 py-3 text-base',
      lg: 'px-8 py-4 text-lg',
      xl: 'px-10 py-5 text-xl',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

export default Button
export { Button }