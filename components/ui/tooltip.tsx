import * as React from 'react'

// Allow arbitrary props so consumer usages like delayDuration/asChild/side pass through
export const TooltipProvider = (props: any) => <div {...props}>{props.children}</div>
export const Tooltip = (props: any) => <div {...props}>{props.children}</div>
export const TooltipTrigger = (props: any) => <div {...props}>{props.children}</div>
export const TooltipContent = (props: any) => <div {...props}>{props.children}</div>

export default Tooltip
