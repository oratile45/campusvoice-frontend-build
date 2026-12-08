'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Check } from 'lucide-react'
import { BrandMark, TAGLINE } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { Notice, Select } from '@/components/ui-kit'
import { ROLE_LIST, ROLES } from '@/lib/roles'
import { EXTERNAL_ORGS } from '@/lib/reference-data'
import { useStore } from '@/lib/store'
import type { ExternalOrgId, RoleId } from '@/lib/types'
import { cn } from '@/lib/utils'

export function LoginForm() {
  const params = useSearchParams()
  const router = useRouter()
  const { state, dispatch } = useStore()
  const initial = (params.get('role') as RoleId) ?? state.role ?? 'student'
  const [role, setRole] = useState<RoleId>(ROLES[initial] ? initial : 'student')
  const [org, setOrg] = useState<ExternalOrgId>(state.externalOrg)

  const next = params.get('next')
  const target = next && next.startsWith(`/${role === 'src' ? 'src' : role}`) ? next : ROLES[role].home

  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-10 md:py-16">
        <div className="flex flex-col gap-3">
          <Link href="/" className="w-fit">
            <BrandMark />
          </Link>
          <p className="text-sm text-muted-foreground">{TAGLINE}</p>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Choose a demonstration role</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Each role has its own dashboard and access permissions. Changes made in one role are reflected for others.
          </p>
        </div>

        <form
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault()
            dispatch({ type: 'SET_ROLE', role, externalOrg: org })
            router.push(target)
          }}
        >
          <fieldset className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <legend className="sr-only">Role</legend>
            {ROLE_LIST.map((r) => {
              const selected = role === r.id
              return (
                <label
                  key={r.id}
                  className={cn(
                    'relative flex cursor-pointer flex-col gap-1.5 rounded-lg border bg-card p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring',
                    selected ? 'border-accent ring-1 ring-accent' : 'border-border hover:border-input',
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r.id}
                    checked={selected}
                    onChange={() => setRole(r.id)}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{r.label}</span>
                    {selected && <Check className="size-4 text-accent" aria-hidden="true" />}
                  </span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{r.description}</span>
                  <span className="text-xs text-muted-foreground">Access: {r.permissions.join(' · ')}</span>
                </label>
              )
            })}
          </fieldset>

          {role === 'stakeholder' && (
            <div className="flex max-w-sm flex-col gap-1.5">
              <label htmlFor="org" className="text-sm font-medium">
                Organisation
              </label>
              <Select id="org" value={org} onChange={(e) => setOrg(e.target.value as ExternalOrgId)}>
                {EXTERNAL_ORGS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-muted-foreground">You will only see cases referred to this organisation.</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" className="h-10 px-5">
              Continue as {ROLES[role].shortLabel}
            </Button>
            <span className="text-sm text-muted-foreground">Signed in as {ROLES[role].demoUser}</span>
          </div>
        </form>

        <Notice title="Prototype notice">
          This demonstration uses synthetic data and a browser-only role selector. It is not production
          authentication. A production deployment would use a secure authentication service with server-side access
          control.
        </Notice>
      </div>
    </main>
  )
}
