/**
 * Pure LaTeX section renderers for mapping profile structures into LaTeX code blocks.
 * Follows the standard Jake Gutierrez single-column format (Task BE-3.15).
 */

import { escapeLatex, escapeLatexUrl } from './escape.js'
import type {
  ExperienceItem,
  EducationItem,
  SkillItem,
  CertificationItem,
  ProjectItem,
} from '../services/profile.service.js'

export interface RenderLinkItem {
  label: string
  url: string
}

/**
 * Formats a date or date range safely into LaTeX (e.g., "Sep 2025 -- Present")
 */
function formatDateRange(startDate: string, endDate?: string | null, current?: boolean): string {
  const start = escapeLatex(startDate || '')
  if (current) return `${start} -- Present`
  if (!endDate) return start
  return `${start} -- ${escapeLatex(endDate)}`
}

/**
 * Renders the top contact and social links row.
 * Format: Phone $|$ Email $|$ LinkedIn $|$ GitHub
 */
export function renderLinksBlock(contact: {
  phone?: string
  email?: string
  location?: string
  website?: string
  linkedin?: string
  github?: string
  customLinks?: RenderLinkItem[]
}): string {
  const parts: string[] = []

  if (contact.phone) {
    const rawPhone = contact.phone.trim()
    const telDigits = rawPhone.replace(/[^0-9+]/g, '')
    parts.push(`\\href{${escapeLatexUrl(`tel:${telDigits}`)}}{${escapeLatex(rawPhone)}}`)
  }

  if (contact.email) {
    const email = contact.email.trim()
    parts.push(`\\href{${escapeLatexUrl(`mailto:${email}`)}}{${escapeLatex(email)}}`)
  }

  if (contact.location) {
    parts.push(escapeLatex(contact.location.trim()))
  }

  if (contact.linkedin) {
    const raw = contact.linkedin.trim()
    const url = raw.startsWith('http') ? raw : `https://www.linkedin.com/in/${raw}`
    const label = raw.startsWith('http')
      ? raw.replace(/^https?:\/\/(www\.)?/, '')
      : `linkedin.com/in/${raw}`
    parts.push(`\\href{${escapeLatexUrl(url)}}{${escapeLatex(label)}}`)
  }

  if (contact.github) {
    const raw = contact.github.trim()
    const url = raw.startsWith('http') ? raw : `https://github.com/${raw}`
    const label = raw.startsWith('http')
      ? raw.replace(/^https?:\/\/(www\.)?/, '')
      : `github.com/${raw}`
    parts.push(`\\href{${escapeLatexUrl(url)}}{${escapeLatex(label)}}`)
  }

  if (contact.website) {
    const raw = contact.website.trim()
    const url = raw.startsWith('http') ? raw : `https://${raw}`
    const label = raw.replace(/^https?:\/\/(www\.)?/, '')
    parts.push(`\\href{${escapeLatexUrl(url)}}{${escapeLatex(label)}}`)
  }

  if (Array.isArray(contact.customLinks)) {
    for (const link of contact.customLinks) {
      if (link.url && link.label) {
        parts.push(`\\href{${escapeLatexUrl(link.url)}}{${escapeLatex(link.label)}}`)
      }
    }
  }

  if (parts.length === 0) return ''
  return parts.join(' $|$\n    ')
}

/**
 * Renders the Experience block using Jake's resume format:
 * \resumeSubheading{Company}{Date Range}{Role / Title}{Location}
 */
export function renderExperienceBlock(items: ExperienceItem[]): string {
  if (!items || items.length === 0) return ''

  const lines: string[] = ['\\vspace{-5pt}', '\\section{Experience}', '\\resumeSubHeadingListStart']

  for (const item of items) {
    const company = escapeLatex(item.company || '')
    const dateRange = formatDateRange(item.startDate, item.endDate, item.current)
    let title = escapeLatex(item.title || '')
    let location = escapeLatex(item.location || '')
    let bullets = item.bullets || []

    // If title was inadvertently set to company name during import, recover role from first bullet
    if (title && company && title.toLowerCase() === company.toLowerCase() && bullets.length > 0) {
      const firstText = typeof bullets[0] === 'string' ? bullets[0] : bullets[0]?.text || ''
      if (
        /engineer|developer|consultant|intern|lead|manager|analyst|trainee|architect|specialist/i.test(
          firstText
        ) ||
        firstText.includes('--')
      ) {
        const split = firstText.split(
          /\s*--\s*|\s*,\s*(?=[A-Z][a-zA-Z\s]+(?:India|USA|Remote|UK|\b[A-Z]{2}\b))/
        )
        if (split.length >= 2) {
          title = escapeLatex(
            split
              .slice(0, split.length - 1)
              .join(' - ')
              .trim()
          )
          if (!location) {
            location = escapeLatex(split[split.length - 1]!.trim())
          }
        } else {
          title = escapeLatex(firstText.trim())
        }
        bullets = bullets.slice(1)
      }
    }

    lines.push(`    \\resumeSubheading`)
    lines.push(`      {${company}}{${dateRange}}`)
    lines.push(`      {${title}}{${location}}`)

    if (bullets && bullets.length > 0) {
      lines.push('      \\resumeItemListStart')
      for (const bullet of bullets) {
        const text = typeof bullet === 'string' ? bullet : bullet.text
        if (text && text.trim().length > 0) {
          lines.push(`        \\resumeItem{${escapeLatex(text)}}`)
        }
      }
      lines.push('      \\resumeItemListEnd')
    }
  }

  lines.push('\\resumeSubHeadingListEnd')
  return lines.join('\n')
}

/**
 * Renders the Education block:
 * \resumeSubheading{Institution}{Location}{Degree}{Date Range}
 */
export function renderEducationBlock(items: EducationItem[]): string {
  if (!items || items.length === 0) return ''

  const lines: string[] = ['\\vspace{-5pt}', '\\section{Education}', '\\resumeSubHeadingListStart']

  for (const item of items) {
    const inst = escapeLatex(item.institution || '')
    const loc = escapeLatex(item.location || '')
    const dateRange = formatDateRange(item.startDate, item.endDate, item.current)

    let degreeField = escapeLatex(item.degree || '')
    if (item.fieldOfStudy) {
      degreeField += ` in ${escapeLatex(item.fieldOfStudy)}`
    }
    if (item.gpa) {
      degreeField += ` (GPA: ${escapeLatex(item.gpa)})`
    }

    lines.push(`    \\resumeSubheading`)
    lines.push(`      {${inst}}{${loc}}`)
    lines.push(`      {${degreeField}}{${dateRange}}`)
  }

  lines.push('\\resumeSubHeadingListEnd')
  return lines.join('\n')
}

/**
 * Renders the Skills block in Jake's resume style:
 * \resumeItemListStart
 *   \resumeItem{\textbf{Category:} Skill 1, Skill 2, ...}
 * \resumeItemListEnd
 */
export function renderSkillsBlock(items: SkillItem[]): string {
  if (!items || items.length === 0) return ''

  // Group skills by category
  const groups = new Map<string, string[]>()
  for (const skill of items) {
    const cat = (skill.category || 'Technical Skills').trim()
    const name = escapeLatex(skill.name)
    if (!groups.has(cat)) {
      groups.set(cat, [])
    }
    groups.get(cat)!.push(name)
  }

  const lines: string[] = ['\\vspace{-5pt}', '\\section{Technical Skills}', '\\resumeItemListStart']

  for (const [category, skills] of groups.entries()) {
    lines.push(`  \\resumeItem{\\textbf{${escapeLatex(category)}:} ${skills.join(', ')}}`)
    lines.push('  \\vspace{-3pt}')
  }

  lines.push('\\resumeItemListEnd')
  return lines.join('\n')
}

/**
 * Renders the Projects block:
 * \resumeProjectHeading{\textbf{Title} $|$ \emph{TechStack}}{Link}
 */
export function renderProjectsBlock(items: ProjectItem[]): string {
  if (!items || items.length === 0) return ''

  const lines: string[] = ['\\vspace{-5pt}', '\\section{Projects}', '\\resumeSubHeadingListStart']

  for (const item of items) {
    const title = escapeLatex(item.title || '')
    const tech =
      item.techStack && item.techStack.length > 0
        ? ` $|$ \\emph{${item.techStack.map(escapeLatex).join(', ')}}`
        : ''

    let linkPart = ''
    if (item.liveUrl) {
      linkPart = `\\href{${escapeLatexUrl(item.liveUrl)}}{Website}`
    } else if (item.repoUrl) {
      linkPart = `\\href{${escapeLatexUrl(item.repoUrl)}}{Code}`
    }

    lines.push(`    \\resumeProjectHeading`)
    lines.push(`      {\\textbf{${title}}${tech}}{${linkPart}}`)

    if (item.description) {
      lines.push('      \\resumeItemListStart')
      lines.push(`        \\resumeItem{${escapeLatex(item.description)}}`)
      lines.push('      \\resumeItemListEnd')
    }
  }

  lines.push('\\resumeSubHeadingListEnd')
  return lines.join('\n')
}

/**
 * Renders the Certifications block in Jake's resume style:
 * \resumeItemListStart
 *   \resumeItem{Cert 1}
 * \resumeItemListEnd
 */
export function renderCertificationsBlock(items: CertificationItem[]): string {
  if (!items || items.length === 0) return ''

  const lines: string[] = ['\\vspace{-5pt}', '\\section{Certifications}', '\\resumeItemListStart']

  for (const item of items) {
    const name = escapeLatex(item.name || '')
    const issuer = item.issuer ? ` (${escapeLatex(item.issuer)})` : ''
    const date = item.issueDate ? ` -- ${escapeLatex(item.issueDate)}` : ''
    const idInfo = item.credentialId
      ? ` $\\vert$ Credential ID: ${escapeLatex(item.credentialId)}`
      : ''

    lines.push(`    \\resumeItem{${name}${issuer}${date}${idInfo}}`)
    lines.push('    \\vspace{-3pt}')
  }

  lines.push('\\resumeItemListEnd')
  return lines.join('\n')
}

/**
 * Renders the Summary block cleanly without nested blocks that distort text.
 */
export function renderSummaryBlock(summary: string | null | undefined): string {
  if (!summary || summary.trim().length === 0) return ''

  return ['\\vspace{-5pt}', '\\section{Professional Summary}', escapeLatex(summary.trim())].join(
    '\n\n'
  )
}
