import { NavLink, useLocation } from 'react-router-dom'
import {
  DollarSign,
  HelpCircle,
  LayoutGrid,
  Link2,
  ShoppingBag,
  User,
} from 'lucide-react'
import logo from '../../assets/logo.svg'

const navItems = [
  { label: 'Dashboard', icon: LayoutGrid, to: '/', end: true, matchPrefix: undefined },
  { label: 'Employees', icon: User, to: '/employees', end: true, matchPrefix: '/employees' },
  { label: 'Payroll', icon: DollarSign, to: '/payments', end: false, matchPrefix: '/payments' },
  { label: 'Marketplace', icon: ShoppingBag, to: '#', end: false, matchPrefix: undefined },
  { label: 'Integrations', icon: Link2, to: '/integrations', end: true, matchPrefix: '/integrations' },
] as const

export function Sidebar() {
  const location = useLocation()

  return (
    <aside className="sticky top-0 flex h-screen w-[212px] shrink-0 flex-col gap-8 border-r border-border-silent bg-white px-3 pb-6 pt-8">
      <img src={logo} alt="Flarius" className="h-6 w-[121px] shrink-0 object-contain object-left" />

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map(({ label, icon: Icon, to, end, matchPrefix }) => (
          <NavLink
            key={label}
            to={to}
            end={end}
            className={({ isActive }) => {
              const active = matchPrefix
                ? location.pathname.startsWith(matchPrefix)
                : isActive
              return `flex items-center gap-2 rounded-md p-2 text-sm leading-4 transition-colors ${
                active
                  ? 'bg-bg-primary font-normal text-text-primary'
                  : 'rounded-2xl text-text-secondary hover:bg-bg-primary/60'
              }`
            }}
            onClick={(e) => {
              if (to === '#') e.preventDefault()
            }}
          >
            <Icon className="size-4 shrink-0" strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <a
        href="#"
        className="flex items-center gap-2 rounded-2xl p-2 text-sm leading-4 text-text-secondary transition-colors hover:bg-bg-primary/60"
      >
        <HelpCircle className="size-4 shrink-0" strokeWidth={1.75} />
        <span>Help</span>
      </a>
    </aside>
  )
}
