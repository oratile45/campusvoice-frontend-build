import { PageHeader } from '@/components/ui-kit'
import { MeetingsPanel } from '@/components/case/meetings-panel'
import { CommitmentTracker } from '@/components/case/commitment-tracker'

export default function SrcCollaboration() {
  return (
    <>
      <PageHeader title="Engagement centre" description="Plan engagements with management and track whether commitments made in meetings are delivered." />
      <div className="grid gap-6 xl:grid-cols-2">
        <MeetingsPanel />
        <CommitmentTracker />
      </div>
    </>
  )
}
