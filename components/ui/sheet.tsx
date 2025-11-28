import * as React from 'react'

// Accept any props (open, onOpenChange, side, etc.) and pass through
export const Sheet = (props: any) => <div {...props}>{props.children}</div>
export const SheetContent = (props: any) => <div {...props} />
export const SheetHeader = (props: any) => <div {...props} />
export const SheetTitle = (props: any) => <div {...props} />
export const SheetDescription = (props: any) => <div {...props} />

export default Sheet
