import { useState } from 'react'
import { motion } from 'framer-motion'

export default function Tabs({ tabs, activeTab, onChange, className = '', variant = 'default' }) {
  const [indicatorStyle, setIndicatorStyle] = useState({ width: 0, left: 0 })

  const variantClasses = {
    default: 'bg-forest-100 dark:bg-forest-900/50',
    underline: 'border-b border-forest-200 dark:border-slate-700',
    pills: '',
  }

  const tabButtonClasses = {
    default: 'text-forest-600 dark:text-forest-400 hover:text-forest-900 dark:hover:text-forest-50 data-[state=active]:text-forest-900 dark:data-[state=active]:text-forest-50',
    underline: 'text-forest-600 dark:text-forest-400 hover:text-forest-900 dark:hover:text-forest-50 border-b-2 border-transparent data-[state=active]:text-forest-900 dark:data-[state=active]:text-forest-50 data-[state=active]:border-sunrise-500',
    pills: 'text-forest-600 dark:text-forest-400 hover:text-forest-900 dark:hover:text-forest-50 rounded-lg data-[state=active]:bg-sunrise-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-sunrise-500/30',
  }

  const updateIndicator = (activeButton) => {
    if (activeButton && variant === 'underline') {
      setIndicatorStyle({
        width: activeButton.offsetWidth,
        left: activeButton.offsetLeft,
      })
    }
  }

  return (
    <div className={`relative ${className}`} role="tablist">
      <div className={`flex gap-1 ${variant === 'underline' ? 'relative' : ''}`}>
        {tabs.map((tab, index) => (
          <button
            key={tab.value}
            ref={(el) => el && tab.value === activeTab && updateIndicator(el)}
            onClick={() => onChange(tab.value)}
            role="tab"
            aria-selected={tab.value === activeTab}
            aria-controls={`panel-${tab.value}`}
            id={`tab-${tab.value}`}
            className={`
              relative px-4 py-2 font-medium text-sm transition-all duration-200
              focus:outline-none focus-visible:ring-2 focus-visible:ring-sunrise-500 focus-visible:ring-offset-2
              ${tabButtonClasses[variant]}
            `}
            data-state={tab.value === activeTab ? 'active' : 'inactive'}
          >
            {tab.label}
          </button>
        ))}
        {variant === 'underline' && (
          <motion.div
            className="absolute bottom-0 h-0.5 bg-sunrise-500 rounded-full"
            style={indicatorStyle}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        )}
      </div>
      <div className="mt-4">
        {tabs.map((tab) => (
          <motion.div
            key={`panel-${tab.value}`}
            role="tabpanel"
            id={`panel-${tab.value}`}
            aria-labelledby={`tab-${tab.value}`}
            hidden={tab.value !== activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {tab.value === activeTab && tab.content}
          </motion.div>
        ))}
      </div>
    </div>
  )
}