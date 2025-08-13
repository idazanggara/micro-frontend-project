import { cn } from "@/lib/utils"

export const LoadingSpinner = ({ className, size = "default", ...props }) => {
  return (
    <div
      className={cn(
        "animate-spin rounded-full border-2 border-gray-300 border-t-blue-600",
        {
          "h-4 w-4": size === "sm",
          "h-8 w-8": size === "default", 
          "h-12 w-12": size === "lg",
        },
        className
      )}
      {...props}
    />
  )
}