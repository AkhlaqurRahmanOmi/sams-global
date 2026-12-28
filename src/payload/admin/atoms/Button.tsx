import { Link } from '@payloadcms/ui'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'quiet' | 'link'
export type ButtonSize = 'md' | 'sm'

type BaseProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  children: ReactNode
}

type LinkButtonProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & {
    href: string
    external?: boolean
  }

type ActionButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    href?: undefined
  }

export type ButtonProps = LinkButtonProps | ActionButtonProps

function buttonClass(variant: ButtonVariant, size: ButtonSize, className?: string): string {
  const parts = ['c-adm-btn', `c-adm-btn--${variant}`]
  if (size === 'sm') parts.push('c-adm-btn--sm')
  if (className) parts.push(className)
  return parts.join(' ')
}

/** Admin action button or pill link matching the artboard `.ab` styles. */
export function Button(props: ButtonProps) {
  const { variant = 'secondary', size = 'md', className, children, ...rest } = props
  const cls = buttonClass(variant, size, className)

  if ('href' in props && props.href !== undefined) {
    const { href, external, ...anchorRest } = rest as Omit<
      LinkButtonProps,
      'variant' | 'size' | 'className' | 'children'
    >
    if (external) {
      return (
        <a className={cls} href={href} target="_blank" rel="noopener noreferrer" {...anchorRest}>
          {children}
        </a>
      )
    }
    return (
      <Link className={cls} href={href} {...anchorRest}>
        {children}
      </Link>
    )
  }

  const { type = 'button', ...btnRest } = rest as Omit<
    ActionButtonProps,
    'variant' | 'size' | 'className' | 'children'
  >
  return (
    <button className={cls} type={type} {...btnRest}>
      {children}
    </button>
  )
}
