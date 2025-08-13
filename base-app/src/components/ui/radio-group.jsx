import * as React from "react"
import { cn } from "@/lib/utils"

const RadioGroup = React.forwardRef(({ className, value, onValueChange, ...props }, ref) => {
  return (
    <div
      className={cn("grid gap-2", className)}
      role="radiogroup"
      ref={ref}
      {...props}
    >
      {React.Children.map(props.children, child =>
        React.cloneElement(child, { selectedValue: value, onValueChange })
      )}
    </div>
  )
})
RadioGroup.displayName = "RadioGroup"

const RadioGroupItem = React.forwardRef(({ className, value, selectedValue, onValueChange, ...props }, ref) => {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selectedValue === value}
      className={cn(
        "aspect-square h-4 w-4 rounded-full border border-primary text-primary shadow focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        selectedValue === value && "bg-primary",
        className
      )}
      onClick={() => onValueChange && onValueChange(value)}
      ref={ref}
      {...props}
    >
      {selectedValue === value && (
        <div className="flex items-center justify-center">
          <div className="h-1.5 w-1.5 rounded-full bg-background" />
        </div>
      )}
    </button>
  )
})
RadioGroupItem.displayName = "RadioGroupItem"

export { RadioGroup, RadioGroupItem }