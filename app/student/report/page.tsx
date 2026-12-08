import { PageHeader } from '@/components/ui-kit'
import { GrievanceAssistant } from '@/components/student/grievance-assistant'

export default function ReportPage() {
  return (
    <>
      <PageHeader
        title="Report a concern"
        description="Tell CampusVoice what's happening in your own words. You'll review everything before it is submitted."
      />
      <GrievanceAssistant />
    </>
  )
}
