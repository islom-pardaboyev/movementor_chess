import type { ComponentProps } from 'react'
import { Icon } from '../components/Icons.tsx'

type Name = ComponentProps<typeof Icon>['name']

export function IconSwap({
  a,
  b,
  on,
  size = 20,
  width = 2,
}: {
  a: Name
  b: Name
  on: boolean
  size?: number
  width?: number
}) {
  return (
    <span className="swap" data-on={on} style={{ width: size, height: size }} aria-hidden="true">
      <Icon name={a} size={size} width={width} />
      <Icon name={b} size={size} width={width} />
    </span>
  )
}
