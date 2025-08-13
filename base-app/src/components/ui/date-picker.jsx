import * as React from "react"
import { cn } from "@/lib/utils"

const DatePicker = React.forwardRef(({ className, value, onChange, ...props }, ref) => {
  return (
    <input
      type="date"
      className={cn(
        "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      value={value}
      onChange={(e) => onChange && onChange(e.target.value)}
      ref={ref}
      {...props}
    />
  )
})
DatePicker.displayName = "DatePicker"

export { DatePicker }