import * as React from 'react'

export const Skeleton = React.forwardRef<any, any>((props, ref) => (
	<div ref={ref} {...props} />
))

export default Skeleton
