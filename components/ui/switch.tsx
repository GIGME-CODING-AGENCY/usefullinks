"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type SwitchProps = {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  className?: string
  disabled?: boolean
  "aria-label"?: string
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked = false, onCheckedChange, className, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onCheckedChange?.(!checked)}
        className={cn(
          "inline-flex h-5 w-9 items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          checked ? "bg-primary" : "bg-input",
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
          className
        )}
        {...props}
      >
        <span
          className={cn(
            "block h-4 w-4 rounded-full bg-transparent shadow-lg transform transition-transform",
            checked ? "translate-x-4" : "translate-x-0"
          )}
        ></span>
      </button>
    )
  }
)
Switch.displayName = "Switch"

export { Switch }
