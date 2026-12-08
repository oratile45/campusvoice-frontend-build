import type { FinancialLoss, HistoricalCase, SourceEvidence } from './types'

export const SOURCES: SourceEvidence[] = [
  {
    id: 'src-sanews-2016',
    title: 'Student protests: damage to university property (Minister of Higher Education and Training, reported figures)',
    publisher: 'SAnews / DHET',
    date: '2016-04-12',
    url: 'https://www.sanews.gov.za/',
    type: 'Government statement',
    verification: 'Verified',
    notes: 'Figures as reported on 12 April 2016. Direct article permalink to be attached during data verification.',
  },
  {
    id: 'src-spu-2024',
    title: 'Sol Plaatje University statements on NSFAS allowance delays and accredited accommodation (March–May 2024)',
    publisher: 'Sol Plaatje University / regional news reporting',
    date: '2024-03-01',
    url: 'https://www.spu.ac.za/',
    type: 'University statement',
    verification: 'Partially verified',
    notes: 'Multiple news reports and institutional statements. Permalinks pending verification.',
  },
  {
    id: 'src-nmu',
    title: 'Nelson Mandela University communications on NSFAS allowances, registration and accommodation shortages',
    publisher: 'Nelson Mandela University / news reporting',
    date: '2024-02-15',
    url: 'https://www.mandela.ac.za/',
    type: 'University statement',
    verification: 'Partially verified',
    notes: 'Recurring start-of-year pattern reported across several years.',
  },
  {
    id: 'src-cput',
    title: 'CPUT statements on residence capacity and accommodation demand',
    publisher: 'Cape Peninsula University of Technology',
    date: '2026-02-01',
    url: 'https://www.cput.ac.za/',
    type: 'University statement',
    verification: 'Pending verification',
    notes: 'Bed capacity figures to be cross-checked against HEMIS and institutional annual reports.',
  },
  {
    id: 'src-scad',
    title: 'Social Conflict Analysis Database (SCAD) — South Africa records',
    publisher: 'Robert S. Strauss Center',
    date: '2025-01-01',
    url: 'https://www.strausscenter.org/ccaps-research-areas/social-conflict/',
    type: 'Dataset',
    verification: 'Partially verified',
  },
  {
    id: 'src-acled',
    title: 'Armed Conflict Location & Event Data (ACLED)',
    publisher: 'ACLED',
    date: '2026-01-01',
    url: 'https://acleddata.com/',
    type: 'Dataset',
    verification: 'Pending verification',
    notes: 'Access licence and extraction pending.',
  },
]

export const DHET_DAMAGE_2016: FinancialLoss[] = [
  ['nwu', 'North-West University', 'NWU', 'North West', 151_000_000],
  ['ukzn', 'University of KwaZulu-Natal', 'UKZN', 'KwaZulu-Natal', 82_000_000],
  ['uwc', 'University of the Western Cape', 'UWC', 'Western Cape', 46_544_446],
  ['tut', 'Tshwane University of Technology', 'TUT', 'Gauteng', 5_073_747.73],
  ['unizulu', 'University of Zululand', 'UNIZULU', 'KwaZulu-Natal', 4_500_000],
  ['uct', 'University of Cape Town', 'UCT', 'Western Cape', 3_200_000],
  ['ufs', 'University of the Free State', 'UFS', 'Free State', 2_800_000],
  ['ul', 'University of Limpopo', 'UL', 'Limpopo', 1_786_294.52],
  ['wits', 'University of the Witwatersrand', 'Wits', 'Gauteng', 1_410_223],
  ['cput', 'Cape Peninsula University of Technology', 'CPUT', 'Western Cape', 689_850.14],
  ['sun', 'Stellenbosch University', 'SU', 'Western Cape', 352_000],
  ['wsu', 'Walter Sisulu University', 'WSU', 'Eastern Cape', 351_287.19],
  ['uj', 'University of Johannesburg', 'UJ', 'Gauteng', 345_000],
  ['ru', 'Rhodes University', 'Rhodes', 'Eastern Cape', 250_000],
].map(([id, institution, shortName, province, amount]) => ({
  id: `loss-2016-${id}`,
  institution: institution as string,
  shortName: shortName as string,
  province: province as string,
  amount: amount as number,
  period: 'Reported to April 2016',
  costType: 'Property damage' as const,
  damageCategory: 'Mixed / unspecified' as const,
  verification: 'Reported (official statement)' as const,
  sourceId: 'src-sanews-2016',
}))

export const HISTORICAL_CASES: HistoricalCase[] = [
  {
    id: 'hc-spu-2024',
    university: 'Sol Plaatje University',
    year: 2024,
    categories: ['funding', 'accommodation'],
    summary:
      'Students raised concerns over delayed NSFAS allowance payments and the quality of accredited off-campus accommodation at the start of the 2024 academic year.',
    documentedResponse:
      'The university attributed delays to discrepancies between the NSFAS portal and institutional funding lists, vetting of first-time recipients and correction of banking details. It committed to address accommodation concerns and support defunded students via a social relief fund.',
    reportedOutcome:
      'Partially resolved. Subsequent reports (May 2024) describe evictions affecting unfunded students not covered by the student-led relief fund.',
    similarity: 0.91,
    sourceTitle: 'Sol Plaatje University statements and regional reporting, 2024',
    sourceUrl: 'https://www.spu.ac.za/',
    verification: 'Partially verified',
    limitations:
      'Outcome evidence is drawn from news reporting; the number of affected students and final resolution dates are not confirmed.',
  },
  {
    id: 'hc-nmu',
    university: 'Nelson Mandela University',
    year: 2024,
    categories: ['funding', 'accommodation', 'registration'],
    summary:
      'Recurring start-of-year concerns about delayed or unpaid allowances, registration blocked by funding status and on-campus accommodation shortages.',
    documentedResponse:
      'Management engaged the SRC to negotiate resolutions, including registration concessions for students awaiting funding confirmation.',
    reportedOutcome:
      'Reported as recurring across multiple years, which suggests structural causes that single-year interventions did not fully address.',
    similarity: 0.84,
    sourceTitle: 'Nelson Mandela University communications and news reporting',
    sourceUrl: 'https://www.mandela.ac.za/',
    verification: 'Partially verified',
    limitations:
      'Responses differ by year. The specific concessions and their uptake have not been verified for every year.',
  },
  {
    id: 'hc-cput',
    university: 'Cape Peninsula University of Technology',
    year: 2026,
    categories: ['accommodation'],
    summary:
      'Residence demand consistently exceeds capacity; students arrive without confirmed housing at the start of the academic year.',
    documentedResponse:
      'Placement prioritised first-year and female students; other applicants directed to accredited private accommodation. Students were advised not to arrive without confirmed arrangements.',
    reportedOutcome:
      'Capacity constraint persists. No evidence yet that prioritisation reduced the number of students without housing.',
    similarity: 0.72,
    sourceTitle: 'CPUT residence and accommodation statements',
    sourceUrl: 'https://www.cput.ac.za/',
    verification: 'Pending verification',
    limitations:
      'Bed counts come from institutional statements and must be cross-checked against HEMIS and annual reports.',
  },
]

export const RESEARCH_PROGRESS = [
  { label: 'Academic documents processed', value: '3' },
  { label: 'Academic document pages', value: '161' },
  { label: 'SCAD social conflict records (South Africa)', value: '1,133' },
  { label: 'Potential higher education events requiring verification', value: '17' },
  { label: 'Contemporary university observations', value: '7 (5 institutions)' },
  { label: 'University enrolment records', value: '26' },
  { label: 'Selected DHET damage observations', value: '11' },
]

export const DATA_SOURCES = [
  'ACLED',
  'SCAD',
  'DHET',
  'HEMIS',
  'NSFAS',
  'Sasria',
  'Academic research',
  'News articles',
  'University statements',
]

export const RESEARCH_QUESTIONS = [
  {
    id: 'RQ1',
    text: 'What are the underlying student grievances, factors associated with protest escalation, and limitations of existing grievance resolution mechanisms in South African universities?',
  },
  {
    id: 'RQ2',
    text: 'What patterns and relationships exist between student grievances, institutional responses, protest escalation, and the associated financial, academic and social consequences?',
  },
  {
    id: 'RQ3',
    text: 'How can Natural Language Processing and data analytics be integrated into an AI-driven framework to support student grievance classification, early intervention and collaborative resolution?',
  },
  {
    id: 'RQ4',
    text: 'How effective is the proposed CampusVoice framework in accurately classifying student grievances, supporting timely institutional responses and facilitating collaborative grievance resolution?',
  },
]
