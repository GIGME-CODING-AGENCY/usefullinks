import * as React from 'react'

export const Separator = React.forwardRef<any, any>((props, ref) => {
	return <hr ref={ref} {...props} />
})

export default Separator
