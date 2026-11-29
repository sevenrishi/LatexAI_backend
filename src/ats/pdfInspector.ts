/**
 * PDF Text Inspection & ATS Parseability Auditor
 * Complies with task BE-5.06 with real-world enterprise ATS parsing standards.
 *
 * Uses `pdf-parse` to extract text from compiled or uploaded PDFs
 * and audits text extractability, essential & supporting sections,
 * contact detail detection, and recruiter content quality (quantified metrics,
 * action verbs, passive voice avoidance).
 */

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { PDFParse } from 'pdf-parse'
import { normalizeText } from './normalize.js'

export interface PdfInspectionIssue {
  code: string
  severity: 'error' | 'warning' | 'info'
  message: string
  deduction: number
}

export interface ContentQualityAnalysis {
  metricsCount: number
  metricsExamples: string[]
  actionVerbsCount: number
  actionVerbsDetected: string[]
  weakPhrasesCount: number
  weakPhrasesDetected: string[]
  estimatedBulletCount: number
  averageWordsPerBullet: number
  chronologicalDatesCount: number
}

export interface PdfInspectionResult {
  textExtractable: boolean
  rawText: string
  pageCount: number
  wordCount: number
  characterCount: number
  detectedSections: string[]
  missingSections: string[]
  contactInfoDetected: {
    hasEmail: boolean
    hasPhone: boolean
    hasLinks: boolean
    hasLocation?: boolean
    hasLinkedIn?: boolean
    hasGitHub?: boolean
  }
  contentAnalysis?: ContentQualityAnalysis
  issues: PdfInspectionIssue[]
  score: number // 0-100 format & parseability score
}

/**
 * Standard section taxonomies used by enterprise ATS systems (Workday, Greenhouse, Taleo, Lever, iCIMS).
 */
const ESSENTIAL_SECTIONS = [
  {
    name: 'Summary',
    importance: 'essential' as const,
    patterns: [
      /\b(professional\s+summary|executive\s+summary|summary|profile|about(?:\s+me)?|career\s+objective|objective|highlights)\b/i,
    ],
  },
  {
    name: 'Experience',
    importance: 'essential' as const,
    patterns: [
      /\b(work\s+experience|professional\s+experience|experience|employment(?:\s+history)?|work\s+history|career\s+history|relevant\s+experience)\b/i,
    ],
  },
  {
    name: 'Education',
    importance: 'essential' as const,
    patterns: [
      /\b(education|academic\s+background|academic\s+history|academics|degree|university|qualifications)\b/i,
    ],
  },
  {
    name: 'Skills',
    importance: 'essential' as const,
    patterns: [
      /\b(technical\s+skills|core\s+competencies|technologies|skills|competencies|areas\s+of\s+expertise|technical\s+proficiencies|tools\s+&\s+technologies)\b/i,
    ],
  },
]

const OPTIONAL_SECTIONS = [
  {
    name: 'Projects',
    importance: 'optional' as const,
    patterns: [
      /\b(projects|technical\s+projects|personal\s+projects|selected\s+projects|key\s+projects|academic\s+projects)\b/i,
    ],
  },
  {
    name: 'Certifications',
    importance: 'optional' as const,
    patterns: [
      /\b(certifications|certificates|licenses(?:\s+&\s+certifications)?|credentials|accreditations)\b/i,
    ],
  },
]

/**
 * High-impact recruiter action verbs (Google XYZ & Amazon STAR resume frameworks).
 */
const POWER_ACTION_VERBS = [
  'accelerate',
  'accelerated',
  'accelerating',
  'achieve',
  'achieved',
  'achieving',
  'administer',
  'administered',
  'advise',
  'advised',
  'analyze',
  'analyzed',
  'analyzing',
  'architect',
  'architected',
  'architecting',
  'automate',
  'automated',
  'automating',
  'build',
  'building',
  'built',
  'builds',
  'centralize',
  'centralized',
  'champion',
  'championed',
  'championing',
  'coach',
  'coached',
  'collaborate',
  'collaborated',
  'collaborating',
  'conceive',
  'conceived',
  'consolidate',
  'consolidated',
  'construct',
  'constructed',
  'constructing',
  'convert',
  'converted',
  'converting',
  'coordinate',
  'coordinated',
  'coordinating',
  'create',
  'created',
  'creating',
  'cut',
  'decrease',
  'decreased',
  'decreasing',
  'deliver',
  'delivered',
  'delivering',
  'deploy',
  'deployed',
  'deploying',
  'design',
  'designed',
  'designing',
  'develop',
  'developed',
  'developing',
  'devise',
  'devised',
  'diminish',
  'diminished',
  'direct',
  'directed',
  'directing',
  'double',
  'doubled',
  'drive',
  'driving',
  'drove',
  'eliminate',
  'eliminated',
  'eliminating',
  'enable',
  'enabled',
  'enabling',
  'enact',
  'enacted',
  'engineer',
  'engineered',
  'engineering',
  'enhance',
  'enhanced',
  'enhancing',
  'establish',
  'established',
  'establishing',
  'evaluate',
  'evaluated',
  'evaluating',
  'execute',
  'executed',
  'executing',
  'expand',
  'expanded',
  'expanding',
  'expedite',
  'expedited',
  'facilitate',
  'facilitated',
  'formulate',
  'formulated',
  'foster',
  'fostered',
  'generate',
  'generated',
  'generating',
  'govern',
  'governed',
  'guide',
  'guided',
  'guiding',
  'halve',
  'halved',
  'head',
  'headed',
  'heading',
  'identify',
  'identified',
  'identifying',
  'implement',
  'implemented',
  'implementing',
  'improve',
  'improved',
  'improving',
  'increase',
  'increased',
  'increasing',
  'initiate',
  'initiated',
  'initiating',
  'innovate',
  'innovated',
  'innovating',
  'install',
  'installed',
  'institute',
  'instituted',
  'integrate',
  'integrated',
  'integrating',
  'introduce',
  'introduced',
  'introducing',
  'invent',
  'invented',
  'launch',
  'launched',
  'launching',
  'lead',
  'leading',
  'leads',
  'led',
  'leverage',
  'leveraged',
  'leveraging',
  'maintain',
  'maintained',
  'maintaining',
  'manage',
  'managed',
  'managing',
  'maximize',
  'maximized',
  'maximizing',
  'mentor',
  'mentored',
  'mentoring',
  'migrate',
  'migrated',
  'migrating',
  'minimize',
  'minimized',
  'minimizing',
  'modernize',
  'modernized',
  'modernizing',
  'negotiate',
  'negotiated',
  'optimize',
  'optimized',
  'optimizing',
  'orchestrate',
  'orchestrated',
  'orchestrating',
  'organize',
  'organized',
  'overhaul',
  'overhauled',
  'overhauling',
  'oversee',
  'oversaw',
  'overseeing',
  'partner',
  'partnered',
  'partnering',
  'pioneer',
  'pioneered',
  'pioneering',
  'plan',
  'planned',
  'planning',
  'produce',
  'produced',
  'producing',
  'program',
  'programmed',
  'programming',
  'promote',
  'promoted',
  'publish',
  'published',
  'raise',
  'raised',
  're-architect',
  're-architected',
  'rearchitected',
  'rebuild',
  'rebuilt',
  'rebuilding',
  'reduce',
  'reduced',
  'reducing',
  'refine',
  'refined',
  'refining',
  'refactor',
  'refactored',
  'refactoring',
  'remodel',
  'remodeled',
  'reorganize',
  'reorganized',
  'replace',
  'replaced',
  'resolve',
  'resolved',
  'resolving',
  'restructure',
  'restructured',
  'revamp',
  'revamped',
  'revamping',
  'revitalize',
  'revitalized',
  'save',
  'saved',
  'saving',
  'scale',
  'scaled',
  'scaling',
  'secure',
  'secured',
  'securing',
  'simplify',
  'simplified',
  'simplifying',
  'slash',
  'slashed',
  'solicit',
  'solicited',
  'solve',
  'solved',
  'solving',
  'spearhead',
  'spearheaded',
  'spearheading',
  'standardize',
  'standardized',
  'standardizing',
  'steer',
  'steered',
  'streamline',
  'streamlined',
  'streamlining',
  'strengthen',
  'strengthened',
  'strengthening',
  'structure',
  'structured',
  'supervise',
  'supervised',
  'surpass',
  'surpassed',
  'train',
  'trained',
  'training',
  'transform',
  'transformed',
  'transforming',
  'triple',
  'tripled',
  'unify',
  'unified',
  'upgrade',
  'upgraded',
  'upgrading',
  'validate',
  'validated',
  'validating',
  'yield',
  'yielded',
  'yielding',
]

/**
 * Weak, passive or filler phrases that degrade recruiter evaluation scores.
 */
const WEAK_PASSIVE_PHRASES = [
  'responsible for',
  'duties included',
  'worked on',
  'assisted in',
  'helped with',
  'helped to',
  'tasked with',
  'participated in',
  'involved with',
  'familiar with',
]

/**
 * Extracts and audits text from a compiled PDF buffer (BE-5.06) with enterprise ATS checks.
 */
export async function inspectPdfText(pdfBuffer: Buffer): Promise<PdfInspectionResult> {
  const issues: PdfInspectionIssue[] = []
  let deductionSum = 0

  if (!pdfBuffer || pdfBuffer.length < 10) {
    return {
      textExtractable: false,
      rawText: '',
      pageCount: 0,
      wordCount: 0,
      characterCount: 0,
      detectedSections: [],
      missingSections: ESSENTIAL_SECTIONS.map((s) => s.name),
      contactInfoDetected: { hasEmail: false, hasPhone: false, hasLinks: false },
      issues: [
        {
          code: 'EMPTY_OR_CORRUPT_PDF',
          severity: 'error',
          message: 'The PDF file is empty or corrupted.',
          deduction: 100,
        },
      ],
      score: 0,
    }
  }

  let extractedRaw = ''
  let pageCount = 1

  try {
    if (typeof PDFParse === 'function') {
      const parser = new PDFParse({ data: pdfBuffer })
      const result = await parser.getText()
      extractedRaw = result.text || ''
      pageCount = result.total || 1
    }
  } catch (err) {
    return {
      textExtractable: false,
      rawText: '',
      pageCount: 1,
      wordCount: 0,
      characterCount: 0,
      detectedSections: [],
      missingSections: ESSENTIAL_SECTIONS.map((s) => s.name),
      contactInfoDetected: { hasEmail: false, hasPhone: false, hasLinks: false },
      issues: [
        {
          code: 'PDF_PARSE_FAILED',
          severity: 'error',
          message: `Unable to extract selectable text from PDF: ${(err as Error).message}`,
          deduction: 80,
        },
      ],
      score: 20,
    }
  }

  const normalized = normalizeText(extractedRaw)
  const words = normalized.split(/\s+/).filter(Boolean)
  const wordCount = words.length
  const characterCount = normalized.length

  // 1. Text Extractability Check (Scanned image PDF guard)
  const textExtractable = wordCount >= 15
  if (!textExtractable) {
    deductionSum += 60
    issues.push({
      code: 'SCANNED_OR_FLATTENED_PDF',
      severity: 'error',
      message:
        'Very little or no selectable text detected. ATS scanners cannot read scanned, image-only, or flattened vector resumes.',
      deduction: 60,
    })
  }

  // 2. Garbled Font Encoding Check
  if (characterCount > 50) {
    let controlChars = 0
    for (let i = 0; i < extractedRaw.length; i++) {
      const code = extractedRaw.charCodeAt(i)
      if ((code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 0xfffd) {
        controlChars++
      }
    }
    const controlRatio = controlChars / characterCount
    if (controlRatio > 0.05) {
      deductionSum += 25
      issues.push({
        code: 'GARBLED_FONT_ENCODING',
        severity: 'error',
        message:
          'High density of unprintable or corrupted characters detected. Ensure LaTeX font packages embed standard Type-1 or TrueType unicode fonts.',
        deduction: 25,
      })
    }
  }

  // 3. Contact Info Detection
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/
  const linkRegex = /(?:https?:\/\/|www\.|linkedin\.com|github\.com)/i
  const linkedinRegex = /(?:linkedin\.com\/in\/[\w-]+|linkedin\.com\/[\w-]+)/i
  const githubRegex = /(?:github\.com\/[\w-]+)/i
  const locationRegex = /\b[A-Z][a-zA-Z\s]+,\s*(?:[A-Z]{2}|[A-Z][a-zA-Z]+)\b|\bRemote\b/i

  const hasEmail = emailRegex.test(extractedRaw)
  const hasPhone = phoneRegex.test(extractedRaw)
  const hasLinks = linkRegex.test(extractedRaw)
  const hasLinkedIn = linkedinRegex.test(extractedRaw)
  const hasGitHub = githubRegex.test(extractedRaw)
  const hasLocation = locationRegex.test(extractedRaw)

  if (!hasEmail) {
    deductionSum += 10
    issues.push({
      code: 'MISSING_EMAIL',
      severity: 'warning',
      message: 'No contact email address identified in resume body.',
      deduction: 10,
    })
  }

  if (!hasPhone) {
    deductionSum += 5
    issues.push({
      code: 'MISSING_PHONE',
      severity: 'info',
      message: 'No contact phone number detected in resume body.',
      deduction: 5,
    })
  }

  if (!hasLinkedIn && !hasGitHub && !hasLinks) {
    issues.push({
      code: 'NO_ONLINE_PRESENCE',
      severity: 'info',
      message: 'No LinkedIn or GitHub/portfolio links detected in resume contact header.',
      deduction: 0,
    })
  }

  // 4. Section Presence Checks (Essential & Optional)
  const detectedSections: string[] = []
  const missingSections: string[] = []

  for (const sec of ESSENTIAL_SECTIONS) {
    const found = sec.patterns.some((pattern) => pattern.test(normalized))
    if (found) {
      detectedSections.push(sec.name)
    } else {
      missingSections.push(sec.name)
      deductionSum += 10
      issues.push({
        code: `MISSING_SECTION_${sec.name.toUpperCase()}`,
        severity: 'warning',
        message: `Essential section "${sec.name}" not clearly identified by standard ATS heading names.`,
        deduction: 10,
      })
    }
  }

  for (const sec of OPTIONAL_SECTIONS) {
    const found = sec.patterns.some((pattern) => pattern.test(normalized))
    if (found) {
      detectedSections.push(sec.name)
    }
  }

  // 5. Length & Word Count Guards
  if (pageCount > 2) {
    deductionSum += 10
    issues.push({
      code: 'EXCESSIVE_PAGE_COUNT',
      severity: 'warning',
      message: `Resume is ${pageCount} pages long. ATS best practices and recruiter standards recommend 1-2 pages maximum.`,
      deduction: 10,
    })
  }

  if (wordCount > 0 && wordCount < 150) {
    deductionSum += 15
    issues.push({
      code: 'INSUFFICIENT_WORD_COUNT',
      severity: 'warning',
      message: `Resume contains only ${wordCount} words, which is unusually brief for ATS keyword matching.`,
      deduction: 15,
    })
  }

  // 6. Recruiter Impact & Content Quality Analysis
  // Quantification check (percentages, currency, multipliers, scale)
  const metricRegex =
    /(?:\b\d+(?:\.\d+)?%|\$\d+(?:,\d+)*(?:\.\d+)?[kKmMbB]?|\b\d+x\b|\b\d+(?:,\d+)*(?:\+)?\s*(?:users|clients|customers|requests|queries|nodes|clusters|services|qps|rps|tps|ms|seconds|hours|minutes|engineers|developers|members|teams|projects)\b)/gi
  const metricMatches = normalized.match(metricRegex) || []
  const metricsCount = metricMatches.length
  const metricsExamples = Array.from(new Set(metricMatches)).slice(0, 5)

  if (metricsCount === 0 && textExtractable) {
    issues.push({
      code: 'LACK_OF_METRICS',
      severity: 'info',
      message:
        'No quantified business impact metrics (%, $, scale, performance numbers) detected. Quantified accomplishments significantly boost candidate ranking.',
      deduction: 0,
    })
  }

  // Action verbs check
  const lowerNormalized = normalized.toLowerCase()
  const detectedVerbs = new Set<string>()
  for (const verb of POWER_ACTION_VERBS) {
    const verbRegex = new RegExp(`\\b${verb}\\b`, 'i')
    if (verbRegex.test(lowerNormalized)) {
      detectedVerbs.add(verb)
    }
  }

  // Passive / weak voice check
  const detectedWeakPhrases: string[] = []
  for (const weak of WEAK_PASSIVE_PHRASES) {
    if (lowerNormalized.includes(weak)) {
      detectedWeakPhrases.push(weak)
    }
  }

  if (detectedWeakPhrases.length > 0) {
    issues.push({
      code: 'PASSIVE_PHRASING_DETECTED',
      severity: 'info',
      message: `Detected weak or passive phrases (${detectedWeakPhrases
        .slice(0, 3)
        .map((w) => `"${w}"`)
        .join(
          ', '
        )}). Replace with strong action verbs (e.g. "Architected", "Engineered", "Optimized").`,
      deduction: 0,
    })
  }

  // Bullet point estimation & length analysis
  const rawLines = extractedRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const bulletLines = rawLines.filter((line) => /^[-*•·▪◦‣]|\d+\.\s/.test(line))
  const estimatedBulletCount = bulletLines.length || Math.max(1, Math.round(rawLines.length * 0.4))
  const totalBulletWords = bulletLines.reduce((acc, l) => acc + l.split(/\s+/).length, 0)
  const averageWordsPerBullet =
    bulletLines.length > 0 ? Math.round(totalBulletWords / bulletLines.length) : 0

  // Date chronological consistency check
  const dateRegex =
    /\b(?:19|20)\d{2}\s*[-–—]\s*(?:(?:19|20)\d{2}|Present|Current)\b|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(?:19|20)\d{2}\b/gi
  const dateMatches = normalized.match(dateRegex) || []
  const chronologicalDatesCount = dateMatches.length

  const score = Math.max(0, Math.min(100, 100 - deductionSum))

  return {
    textExtractable,
    rawText: extractedRaw,
    pageCount,
    wordCount,
    characterCount,
    detectedSections,
    missingSections: missingSections.filter((s) => !detectedSections.includes(s)),
    contactInfoDetected: {
      hasEmail,
      hasPhone,
      hasLinks,
      hasLocation,
      hasLinkedIn,
      hasGitHub,
    },
    contentAnalysis: {
      metricsCount,
      metricsExamples,
      actionVerbsCount: detectedVerbs.size,
      actionVerbsDetected: Array.from(detectedVerbs).slice(0, 12),
      weakPhrasesCount: detectedWeakPhrases.length,
      weakPhrasesDetected: detectedWeakPhrases,
      estimatedBulletCount,
      averageWordsPerBullet,
      chronologicalDatesCount,
    },
    issues,
    score,
  }
}
