import { Button as AntButton, type ButtonProps as AntButtonProps } from 'antd'

export type ButtonProps = AntButtonProps

/**
 * Shared Button — wraps antd's Button so the rest of the app depends on
 * this component, not on antd directly. Extend this component (not antd's)
 * when the design needs a variant antd doesn't offer.
 */
export function Button(props: ButtonProps) {
  return <AntButton {...props} />
}
