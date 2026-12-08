import Link from 'next/link'
import {
  ArrowRight,
  ClipboardCheck,
  Handshake,
  LifeBuoy,
  Lock,
  MessageSquare,
  Phone,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { BrandMark, TAGLINE } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { LandingFaq } from '@/components/landing/faq'

const STEPS = [
  { icon: MessageSquare, title: 'Describe your concern', body: 'Tell CampusVoice what is happening in your own words. You do not need to know which office handles it.' },
  { icon: Search, title: 'It reaches the right people', body: 'Your concern is routed to the responsible offices — for example Financial Aid, Residence Services or NSFAS — with your consent.' },
  { icon: Handshake, title: 'Stakeholders work together', body: 'Offices share one case workspace, agree on an action plan and record commitments with clear deadlines.' },
  { icon: ClipboardCheck, title: 'You see progress', body: 'Follow every step on your case timeline and confirm when your concern has actually been resolved.' },
]

const RIGHTS = [
  'You can raise a concern without fear of penalty. Submitting a grievance never affects your academic record or funding.',
  'Sensitive concerns — including GBV, harassment, discrimination and personal safety — are handled confidentially and never appear in public listings.',
  'Collective concerns are anonymised. Your name is never shown to other students.',
  'CampusVoice does not profile students, predict protest participation or assign individual risk scores.',
  'Peaceful protest is a constitutional right. CampusVoice exists to resolve concerns early, not to suppress student voice.',
]

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-card">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-6">
          <Link href="/">
            <BrandMark />
          </Link>
          <div className="ml-auto hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#how-it-works" className="hover:text-foreground">How it works</a>
            <a href="#rights" className="hover:text-foreground">Privacy & rights</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
            <a href="#assistance" className="hover:text-foreground">Get help</a>
          </div>
          <Button variant="outline" className="ml-auto md:ml-0" render={<Link href="/login?role=management" />}>
            Stakeholder login
          </Button>
        </nav>
      </header>

      <main>
        <section className="border-b border-border bg-card">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:px-6 md:py-20 lg:grid-cols-5">
            <div className="flex flex-col gap-6 lg:col-span-3">
              <p className="text-sm font-medium text-accent">For students at South Africa&apos;s public universities</p>
              <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                Raise a concern once. Get it to the people who can resolve it.
              </h1>
              <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground">
                CampusVoice helps you report funding, accommodation, registration and welfare concerns, connects you
                with the responsible offices, and keeps everyone accountable until your concern is resolved.
              </p>
              <p className="text-sm font-medium text-foreground">{TAGLINE}</p>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" className="h-10 px-4" render={<Link href="/login?role=student&next=/student/report" />}>
                  <MessageSquare aria-hidden="true" />
                  Report a concern
                </Button>
                <Button size="lg" variant="outline" className="h-10 px-4" render={<Link href="/login?role=student&next=/student/concerns" />}>
                  <ClipboardCheck aria-hidden="true" />
                  Track my concern
                </Button>
                <Button size="lg" variant="outline" className="h-10 px-4" render={<Link href="/login?role=student&next=/student/support" />}>
                  <LifeBuoy aria-hidden="true" />
                  Access support
                </Button>
              </div>
            </div>
            <aside className="flex flex-col gap-4 rounded-lg border border-border bg-background p-5 lg:col-span-2">
              <div className="flex items-center gap-2">
                <Lock className="size-4 text-success" aria-hidden="true" />
                <p className="text-sm font-semibold">Need confidential help?</p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                For gender-based violence, harassment, discrimination or personal safety, use the confidential pathway.
                Only authorised specialist staff can see these reports.
              </p>
              <Button variant="secondary" render={<Link href="/login?role=student&next=/student/support" />}>
                Confidential assistance
                <ArrowRight aria-hidden="true" />
              </Button>
              <div className="rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm leading-relaxed">
                <p className="font-medium text-foreground">In immediate danger?</p>
                <p className="text-muted-foreground">
                  Call SAPS on <strong className="text-foreground">10111</strong> or the GBV Command Centre on{' '}
                  <strong className="text-foreground">0800 428 428</strong> (24 hours, free).
                </p>
              </div>
            </aside>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <div className="flex max-w-2xl flex-col gap-2 pb-8">
            <h2 className="text-xl font-semibold tracking-tight">How CampusVoice supports resolution</h2>
            <p className="leading-relaxed text-muted-foreground">
              Many concerns stay unresolved because information is spread across emails, offices and organisations.
              CampusVoice brings them into one accountable process.
            </p>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                    <s.icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">Step {i + 1}</span>
                </div>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-2 md:px-6">
            <div className="flex flex-col gap-3">
              <Users className="size-5 text-accent" aria-hidden="true" />
              <h2 className="text-xl font-semibold tracking-tight">Not alone with the same problem?</h2>
              <p className="leading-relaxed text-muted-foreground">
                If many students face the same issue, you can indicate &quot;I&apos;m also affected&quot; on an anonymised
                community concern. Your SRC can then raise it collectively. Your identity is never shown.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Phone className="size-5 text-accent" aria-hidden="true" />
              <h2 className="text-xl font-semibold tracking-tight">No data or smartphone?</h2>
              <p className="leading-relaxed text-muted-foreground">
                Your SRC can capture your concern at a student meeting, walk-in consultation, over the phone or on a
                paper form — with your consent — so you can still be heard.
              </p>
            </div>
          </div>
        </section>

        <section id="rights" className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="flex flex-col gap-2">
              <ShieldCheck className="size-5 text-success" aria-hidden="true" />
              <h2 className="text-xl font-semibold tracking-tight">Your privacy and rights</h2>
              <p className="leading-relaxed text-muted-foreground">
                CampusVoice is designed to support future compliance with the Protection of Personal Information Act
                (POPIA).
              </p>
            </div>
            <ul className="flex flex-col gap-3 lg:col-span-2">
              {RIGHTS.map((r) => (
                <li key={r} className="flex gap-3 rounded-lg border border-border bg-card p-4 text-sm leading-relaxed">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="faq" className="border-t border-border bg-card">
          <div className="mx-auto max-w-3xl px-4 py-14 md:px-6">
            <h2 className="pb-6 text-xl font-semibold tracking-tight">Frequently asked questions</h2>
            <LandingFaq />
          </div>
        </section>

        <section id="assistance" className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <h2 className="pb-6 text-xl font-semibold tracking-tight">Contact and assistance</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { t: 'Your SRC office', b: 'Visit your campus SRC for assisted reporting and collective concerns.' },
              { t: 'Student Counselling', b: 'Free, confidential counselling is available at every public university.' },
              { t: 'SADAG helpline', b: 'Mental health support: 0800 567 567 (24 hours, free).' },
            ].map((c) => (
              <div key={c.t} className="flex flex-col gap-1 rounded-lg border border-border bg-card p-5">
                <p className="font-semibold">{c.t}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">{c.b}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm md:flex-row md:items-center md:justify-between md:px-6">
          <p>
            <strong>CampusVoice</strong> — developed by The AI Whisperers for the DIRISA Student Datathon Challenge 2026.
          </p>
          <p className="text-primary-foreground/80">Prototype using synthetic demonstration data.</p>
        </div>
      </footer>
    </div>
  )
}
