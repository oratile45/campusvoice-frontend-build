const FAQS = [
  { q: 'Is CampusVoice an AI that makes decisions about my case?', a: 'No. CampusVoice suggests a category and the right offices, but you confirm or correct it. Every intervention is reviewed and approved by people. The assistant in this prototype is simulated — no real AI model is connected yet.' },
  { q: 'Who can see my concern?', a: 'Only the offices responsible for your concern. Confidential concerns are visible only to authorised specialist staff. Community concerns are anonymised and never show your name.' },
  { q: 'Will reporting a concern affect my studies or funding?', a: 'No. Raising a grievance must never result in a penalty. If you believe you were penalised, report it — it will be escalated to the University Ombud.' },
  { q: 'Does CampusVoice monitor protests or students?', a: 'No. CampusVoice does not profile activists, predict who will protest or treat peaceful protest as a threat. It focuses on resolving the underlying concerns.' },
  { q: 'What if an office does not respond?', a: 'Every assignment has a response deadline. When a deadline or commitment is missed, oversight personnel are notified and the case can be escalated, and you see this on your timeline.' },
  { q: 'Can I get help without submitting a formal grievance?', a: 'Yes. The assistant can give support guidance and point you to services without creating a case.' },
]

export function LandingFaq() {
  return (
    <div className="flex flex-col divide-y divide-border rounded-lg border border-border">
      {FAQS.map((f) => (
        <details key={f.q} className="group px-5 py-4">
          <summary className="cursor-pointer list-none font-medium text-foreground marker:hidden">
            <span className="flex items-center justify-between gap-4">
              {f.q}
              <span aria-hidden="true" className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
            </span>
          </summary>
          <p className="pt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  )
}
