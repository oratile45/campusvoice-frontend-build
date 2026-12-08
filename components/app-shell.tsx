'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import {
  Bell,
  BarChart3,
  Calculator,
  ClipboardList,
  Cpu,
  Database,
  FileText,
  Folder,
  Handshake,
  Home,
  Inbox,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldAlert,
  Sparkles,
  Table2,
  Users,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ROLES } from '@/lib/roles'
import { EXTERNAL_ORGS } from '@/lib/reference-data'
import { useStore, useVisibleNotifications } from '@/lib/store'
import type { RoleId } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { BrandMark } from '@/components/brand'
import { NotificationBell } from '@/components/notifications/notification-bell'

const ICONS: Record<string, typeof Home> = {
  home: Home,
  message: MessageSquare,
  folder: Folder,
  users: Users,
  bell: Bell,
  lifebuoy: LifeBuoy,
  clipboard: ClipboardList,
  file: FileText,
  handshake: Handshake,
  table: Table2,
  sparkles: Sparkles,
  chart: BarChart3,
  calculator: Calculator,
  inbox: Inbox,
  database: Database,
  cpu: Cpu,
}

function SidebarNav({ role, onNavigate }: { role: RoleId; onNavigate?: () => void }) {
  const pathname = usePathname()
  const config = ROLES[role]
  const unread = useVisibleNotifications().filter((n) => !n.readBy.includes(role)).length
  const items = [...config.nav, { href: '/settings', label: 'Settings & Privacy', icon: 'settings' }]

  return (
    <nav aria-label={`${config.shortLabel} navigation`} className="flex flex-col gap-0.5">
      {items.map((item) => {
        const Icon = item.icon === 'settings' ? Settings : ICONS[item.icon] ?? Home
        const active = pathname === item.href || (item.href !== config.home && pathname.startsWith(`${item.href}/`))
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            <span className="flex-1">{item.label}</span>
            {item.icon === 'bell' && unread > 0 && (
              <span className="rounded-full bg-sidebar-primary px-1.5 text-xs tabular-nums text-sidebar-primary-foreground">
                {unread}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

function SidebarContent({ role, onNavigate }: { role: RoleId; onNavigate?: () => void }) {
  const { state, dispatch } = useStore()
  const router = useRouter()
  const config = ROLES[role]
  const org = EXTERNAL_ORGS.find((o) => o.id === state.externalOrg)

  return (
    <div className="flex h-full flex-col gap-6 bg-sidebar px-3 py-5">
      <Link href={config.home} className="px-2" onClick={onNavigate}>
        <BrandMark inverted />
      </Link>
      <div className="rounded-md border border-sidebar-border px-3 py-2.5">
        <p className="text-xs uppercase tracking-wide text-sidebar-foreground/70">Signed in as</p>
        <p className="text-sm font-medium text-sidebar-accent-foreground">{config.demoUser}</p>
        <p className="text-xs text-sidebar-foreground">
          {role === 'stakeholder' && org ? org.name : config.label}
        </p>
      </div>
      <SidebarNav role={role} onNavigate={onNavigate} />
      <div className="mt-auto flex flex-col gap-2 px-1">
        <p className="text-xs leading-relaxed text-sidebar-foreground/70">
          Demonstration prototype. Role restrictions are enforced in the browser only and are not production security.
        </p>
        <button
          type="button"
          onClick={() => {
            dispatch({ type: 'SET_ROLE', role: null })
            router.push('/login')
          }}
          className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Switch role
        </button>
      </div>
    </div>
  )
}

export function AppShell({ allow, children }: { allow: RoleId[] | 'any'; children: ReactNode }) {
  const { state, hydrated } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const role = state.role

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background" aria-busy="true">
        <p className="text-sm text-muted-foreground">Loading CampusVoice…</p>
      </div>
    )
  }

  if (!role || (allow !== 'any' && !allow.includes(role))) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background px-4">
        <div className="flex max-w-md flex-col items-center gap-4 rounded-lg border border-border bg-card p-8 text-center">
          <ShieldAlert className="size-8 text-warning" aria-hidden="true" />
          <h1 className="text-lg font-semibold">Access restricted</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {role
              ? `The ${ROLES[role].label} role does not have permission to view this area.`
              : 'Please choose a demonstration role to continue.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button render={<Link href="/login" />}>Choose a role</Button>
            {role && (
              <Button variant="outline" render={<Link href={ROLES[role].home} />}>
                Go to my dashboard
              </Button>
            )}
          </div>
        </div>
      </main>
    )
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <aside className="no-print sticky top-0 hidden h-dvh w-64 shrink-0 lg:block">
        <SidebarContent role={role} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            className="absolute inset-0 bg-primary/40"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">
            <SidebarContent role={role} onNavigate={() => setMobileOpen(false)} />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1 text-sidebar-foreground hover:bg-sidebar-accent"
              aria-label="Close navigation"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-card/95 px-4 backdrop-blur md:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-1.5 text-foreground hover:bg-muted lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="size-5" />
          </button>
          <div className="lg:hidden">
            <BrandMark compact />
          </div>
          <span className="hidden rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground md:inline">
            {ROLES[role].label}
          </span>
          <div className="ml-auto flex items-center gap-1">
            <NotificationBell />
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 md:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
