import * as React from "react"
import { cn } from "@/lib/utils"

const Select = ({ children, value, onValueChange }) => {
  const [selectedValue, setSelectedValue] = React.useState(value || "")
  const [isOpen, setIsOpen] = React.useState(false)

  React.useEffect(() => {
    if (value !== undefined) {
      setSelectedValue(value)
    }
  }, [value])

  const handleValueChange = (newValue) => {
    setSelectedValue(newValue)
    setIsOpen(false)
    if (onValueChange) {
      onValueChange(newValue)
    }
  }

  return (
    <div className="relative">
      {React.Children.map(children, child =>
        React.cloneElement(child, { 
          selectedValue, 
          isOpen, 
          setIsOpen, 
          onValueChange: handleValueChange 
        })
      )}
    </div>
  )
}

const SelectTrigger = ({ className, children, selectedValue, isOpen, setIsOpen, ...props }) => (
  <button
    type="button"
    className={cn(
      "flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    onClick={() => setIsOpen(!isOpen)}
    {...props}
  >
    {children}
    <span className="ml-2">▼</span>
  </button>
)

const SelectValue = ({ placeholder, selectedValue }) => (
  <span className={cn(selectedValue ? "" : "text-muted-foreground")}>
    {selectedValue || placeholder}
  </span>
)

const SelectContent = ({ className, children, isOpen, onValueChange, ...props }) => {
  if (!isOpen) return null

  return (
    <div
      className={cn(
        "absolute top-full z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md",
        className
      )}
      {...props}
    >
      {React.Children.map(children, child =>
        React.cloneElement(child, { onValueChange })
      )}
    </div>
  )
}

const SelectItem = ({ className, children, value, onValueChange, ...props }) => (
  <button
    type="button"
    className={cn(
      "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 px-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
      className
    )}
    onClick={() => onValueChange(value)}
    {...props}
  >
    {children}
  </button>
)

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }