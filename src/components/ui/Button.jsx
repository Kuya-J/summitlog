import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'

const Button = forwardRef(
  ({ children, variant = 'primary', size = 'md', disabled, loading, className = '', ...props }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'

    const variantClasses = {
      primary: 'bg-sunrise-500 text-white hover:bg-sunrise-600 focus-visible:ring-sunrise-500 shadow-lg shadow-sunrise-500/30',
      secondary: 'bg-forest-600 text-white hover:bg-forest-700 focus-visible:ring-forest-500',
      outline: 'border-2 border-forest-600 text-forest-600 hover:bg-forest-50 focus-visible:ring-forest-500 dark:border-forest-400 dark:text-forest-400 dark:hover:bg-forest-900/50',
      ghost: 'text-forest-600 hover:bg-forest-100 dark:text-forest-400 dark:hover:bg-forest-900/30',
      danger: 'bg-red-500 text-white hover:bg-red-600 focus-visible:ring-red-500 shadow-lg shadow-red-500/30',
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