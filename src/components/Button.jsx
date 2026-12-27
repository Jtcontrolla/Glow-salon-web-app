import { Link } from 'react-router-dom'

// One button for links, external links and form buttons.
// variant: 'dark' | 'light' | 'outline' | 'outline-light' | 'whatsapp'
export default function Button({ to, href, variant = 'dark', children, className = '', ...rest }) {
  const cls = `btn btn-${variant} ${className}`.trim()

  if (to) {
    return <Link to={to} className={cls} {...rest}>{children}</Link>
  }
  if (href) {
    const external = href.startsWith('http')
    return (
      <a href={href} className={cls} {...(external && { target: '_blank', rel: 'noreferrer' })} {...rest}>
        {children}
      </a>
    )
  }
  return <button className={cls} {...rest}>{children}</button>
}
