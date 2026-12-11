/**
 * High-fidelity Fallback PDF Generator.
 * Parses rendered LaTeX resume templates (Jake Gutierrez / standard single-column formats)
 * and produces clean, beautifully formatted standard-compliant PDF 1.4 documents
 * with built-in Type 1 fonts (Times-Bold, Times-Roman, Times-Italic).
 *
 * Fully spans 100% of the printable text area with right-aligned dates/locations
 * and justified paragraph lines matching genuine LaTeX typesetting.
 */

function sanitizePdfText(str: string): string {
  return str
    .replace(/[—–]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[•·]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
}

function cleanLatexFormatting(str: string): string {
  return str
    .replace(/\\href\{[^}]*\}\{([^}]+)\}/g, '$1')
    .replace(/\\textbf\{([^}]+)\}/g, '$1')
    .replace(/\\textit\{([^}]+)\}/g, '$1')
    .replace(/\\emph\{([^}]+)\}/g, '$1')
    .replace(/\\scshape\b/g, '')
    .replace(/\\small\b/g, '')
    .replace(/\\large\b/g, '')
    .replace(/\\Huge\b/g, '')
    .replace(/\\LARGE\b/g, '')
    .replace(/\\bfseries\b/g, '')
    .replace(/\\vspace\{[^}]*\}/g, '')
    .replace(/\\hspace\{[^}]*\}/g, '')
    .replace(/\\\$/g, '$')
    .replace(/\\%/g, '%')
    .replace(/\\&/g, '&')
    .replace(/\\#/g, '#')
    .replace(/\\_/g, '_')
    .replace(/\$\|\$/g, '|')
    .replace(/\\vert\b/g, '|')
    .replace(/\\mid\b/g, '|')
    .replace(/\\textbullet(?:\{\})?/g, '')
    .replace(/\\[a-zA-Z]+\b/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Calculates accurate typographical width of text in Times-Roman at a given font size.
 */
function measureTimesWidth(text: string, fontSize: number, isBold = false): number {
  let units = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!
    const code = text.charCodeAt(i)
    if (code === 32) {
      units += 250 // space
    } else if (code >= 65 && code <= 90) {
      // Uppercase A-Z
      units += isBold ? 760 : 700
    } else if (code >= 97 && code <= 122) {
      // Lowercase a-z
      if ('ilj'.includes(ch)) units += isBold ? 310 : 275
      else if ('ftr'.includes(ch)) units += isBold ? 370 : 330
      else if ('mw'.includes(ch)) units += isBold ? 840 : 770
      else units += isBold ? 520 : 475
    } else if (code >= 48 && code <= 57) {
      units += 500 // digits
    } else if (ch === '-' || ch === '–' || ch === '—') {
      units += 380
    } else if (ch === ',' || ch === '.' || ch === ':' || ch === ';') {
      units += 250
    } else if (ch === '(' || ch === ')' || ch === '[' || ch === ']') {
      units += 330
    } else {
      units += 400
    }
  }
  return (units / 1000) * fontSize
}

/**
 * Wraps text into lines that strictly fill the target width in points.
 */
function wrapTextToWidth(
  text: string,
  targetWidth: number,
  fontSize: number,
  isBold = false
): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let current = ''

  for (const w of words) {
    if (!w) continue
    const candidate = current ? `${current} ${w}` : w
    if (measureTimesWidth(candidate, fontSize, isBold) <= targetWidth) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = w
    }
  }
  if (current) lines.push(current)
  return lines
}

/**
 * Renders a line of text, automatically calculating inter-word spacing (Tw)
 * to achieve full LaTeX-style justification across targetWidth.
 */
function renderLine(
  commands: string[],
  line: string,
  x: number,
  y: number,
  targetWidth: number,
  fontSize: number,
  fontRef: string,
  isLastLine: boolean,
  color = '0.15 0.15 0.15 rg'
): void {
  commands.push('BT')
  commands.push(`${fontRef} ${fontSize} Tf`)
  commands.push(color)
  commands.push(`${x} ${y} Td`)

  const textWidth = measureTimesWidth(line, fontSize, fontRef === '/F1')
  const remaining = targetWidth - textWidth
  const spaceCount = (line.match(/ /g) || []).length

  // Only apply Tw justification to non-final lines with multiple words
  if (!isLastLine && spaceCount > 0 && remaining > 0 && remaining < 55) {
    const wordSpacing = remaining / spaceCount
    commands.push(`${wordSpacing.toFixed(3)} Tw (${sanitizePdfText(line)}) Tj 0 Tw`)
  } else {
    commands.push(`(${sanitizePdfText(line)}) Tj`)
  }
  commands.push('ET')
}

function extractSubheadingArgs(block: string): string[] {
  const args: string[] = []
  let depth = 0
  let current = ''
  let inArg = false

  for (let i = 0; i < block.length && args.length < 4; i++) {
    const char = block[i]
    if (char === '{') {
      if (depth === 0) {
        inArg = true
        current = ''
      } else {
        current += char
      }
      depth++
    } else if (char === '}') {
      depth--
      if (depth === 0 && inArg) {
        inArg = false
        args.push(cleanLatexFormatting(current))
      } else if (depth > 0) {
        current += char
      }
    } else if (inArg) {
      current += char
    }
  }
  return args
}

/**
 * Extracts all `\resumeItem{...}` contents from a LaTeX block using brace-depth
 * matching so nested commands like `\textbf{...}` or `\href{...}{...}` do not
 * prematurely terminate the match.
 */
function extractResumeItems(block: string): string[] {
  const items: string[] = []
  const markerRe = /\\resumeItem\s*\{/g
  let match: RegExpExecArray | null

  while ((match = markerRe.exec(block)) !== null) {
    let depth = 1
    let i = match.index + match[0].length
    let content = ''

    while (i < block.length && depth > 0) {
      const ch = block[i]!
      if (ch === '\\' && i + 1 < block.length) {
        const next = block[i + 1]!
        if (next === '{' || next === '}') {
          content += ch + next
          i += 2
          continue
        }
      }
      if (ch === '{') {
        depth++
        content += ch
      } else if (ch === '}') {
        depth--
        if (depth > 0) {
          content += ch
        }
      } else {
        content += ch
      }
      i++
    }

    if (depth === 0 && content.trim()) {
      items.push(cleanLatexFormatting(content))
    }
    markerRe.lastIndex = i
  }

  return items
}

interface ParsedSection {
  title: string
  content: string
}

function extractCandidateName(bodyLatex: string): string {
  // Restrict name search to the document header (before the first \section)
  // so project titles or company names in \textbf{} are never mistaken for the candidate's name.
  const firstSecIdx = bodyLatex.search(/\\section\*?\{/)
  const headerLatex = firstSecIdx !== -1 ? bodyLatex.slice(0, firstSecIdx) : bodyLatex

  const hdr = headerLatex
    .replace(/\\begin\{(?:center|flushleft)\}|\\end\{(?:center|flushleft)\}/gi, '')
    .replace(/\\color\{[^}]*\}/g, '')

  const nameMatch =
    hdr.match(/\\MakeUppercase\{([^}]+)\}/i) ||
    hdr.match(/\{\\(?:Huge|LARGE|Large|huge)\b[^}]*\\textbf\{([^}]+)\}\s*\}/i) ||
    hdr.match(
      /\\textbf\{\\(?:Huge|LARGE|Large|huge)\b(?:\s*\\(?:scshape|sffamily|bfseries))*\s*([^}]+)\}/i
    ) ||
    hdr.match(
      /\{\\(?:Huge|LARGE|Large|huge)\b(?:\s*\\(?:bfseries|scshape|sffamily|rmfamily|itshape))*\s*([^}\n]+)\}/i
    ) ||
    hdr.match(/\\textbf\{([^}]+)\}/i)

  const rawCandidateName = nameMatch && nameMatch[1] ? nameMatch[1] : 'Resume'
  return cleanLatexFormatting(rawCandidateName) || 'Resume'
}

export function generateFallbackPdf(latex: string): {
  pdfBuffer: Buffer
  pageCount: number
} {
  // 0. Strip LaTeX comments (% ...) and isolate document body (ignore preamble \newcommand macros)
  const cleanLatex = latex.replace(/(^|[^\\])%.*$/gm, '$1')
  const docStartIdx = cleanLatex.indexOf('\\begin{document}')
  const bodyLatex = docStartIdx !== -1 ? cleanLatex.slice(docStartIdx) : cleanLatex

  // 1. Extract Candidate Name from document header
  const candidateName = extractCandidateName(bodyLatex)

  // 2. Extract Contact and Social Links
  const contactParts: string[] = []
  const phoneMatch = bodyLatex.match(/\+?\d{1,4}[-.\s]?\(?\d{2,4}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)
  if (phoneMatch) contactParts.push(phoneMatch[0].trim())

  const emailMatch =
    bodyLatex.match(/mailto:([^}]+)/) ||
    bodyLatex.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/)
  if (emailMatch && emailMatch[1]) contactParts.push(emailMatch[1].trim())

  const linkedinMatch = bodyLatex.match(/linkedin\.com\/in\/[\w-]+/i)
  if (linkedinMatch) {
    contactParts.push(linkedinMatch[0].trim())
  } else if (bodyLatex.includes('linkedin.com')) {
    contactParts.push('linkedin.com')
  }

  const githubMatch = bodyLatex.match(/github\.com\/[\w-]+/i)
  if (githubMatch) {
    contactParts.push(githubMatch[0].trim())
  } else if (bodyLatex.includes('github.com')) {
    contactParts.push('github.com')
  }

  // 3. Extract Sections cleanly
  const sections: ParsedSection[] = []
  const sectionRegex = /\\section\{([^}]+)\}([\s\S]*?)(?=\\section\{|\\end\{document\}|$)/gi
  let secMatch: RegExpExecArray | null
  while ((secMatch = sectionRegex.exec(bodyLatex)) !== null) {
    if (secMatch[1] && secMatch[2]) {
      sections.push({
        title: cleanLatexFormatting(secMatch[1]).trim(),
        content: secMatch[2].trim(),
      })
    }
  }

  // 4. Drawing and Layout Engine (Full width layout matching Jake Gutierrez resume)
  const pages: string[] = []
  let commands: string[] = []
  let y = 756
  const margin = 36 // 0.5 in
  const pageWidth = 612 // letter paper 8.5 in
  const pageHeight = 792 // letter paper 11 in
  const fullTextWidth = pageWidth - margin * 2 // 540 pt
  const rightMarginX = pageWidth - margin // 576 pt
  const bottomLimit = 36

  function startNewPage() {
    if (commands.length > 0) {
      pages.push(commands.join('\n'))
    }
    commands = []
    y = 756
  }

  function checkPageBreak(needed: number) {
    if (y - needed < bottomLimit) {
      startNewPage()
    }
  }

  // Header on Page 1: Centered Candidate Name
  const nameWidthEst = measureTimesWidth(candidateName, 19, true)
  const nameX = Math.max(margin, Math.round((pageWidth - nameWidthEst) / 2))

  commands.push('BT')
  commands.push('/F1 19 Tf')
  commands.push('0 0 0 rg')
  commands.push(`${nameX} ${y} Td`)
  commands.push(`(${sanitizePdfText(candidateName)}) Tj`)
  commands.push('ET')
  y -= 15

  // Centered Contact Details Row
  if (contactParts.length > 0) {
    const contactLine = contactParts.join('  |  ')
    const contactWidthEst = measureTimesWidth(contactLine, 8.5, false)
    const contactX = Math.max(margin, Math.round((pageWidth - contactWidthEst) / 2))

    commands.push('BT')
    commands.push('/F2 8.5 Tf')
    commands.push('0.2 0.2 0.2 rg')
    commands.push(`${contactX} ${y} Td`)
    commands.push(`(${sanitizePdfText(contactLine)}) Tj`)
    commands.push('ET')
    y -= 13
  }

  // Render Each Section
  for (const sec of sections) {
    checkPageBreak(38)

    // Section title
    commands.push('BT')
    commands.push('/F1 10.5 Tf')
    commands.push('0 0 0 rg')
    commands.push(`${margin} ${y} Td`)
    commands.push(`(${sanitizePdfText(sec.title.toUpperCase())}) Tj`)
    commands.push('ET')
    y -= 3

    // Full-width section underline divider rule (36 pt to 576 pt)
    commands.push(`0.75 w 0 0 0 RG ${margin} ${y} m ${rightMarginX} ${y} l S`)
    y -= 10

    const lowerTitle = sec.title.toLowerCase()

    if (
      lowerTitle.includes('summary') ||
      lowerTitle.includes('profile') ||
      lowerTitle.includes('about')
    ) {
      const plainText = cleanLatexFormatting(sec.content)
      // Wrap to full 540 pt text width
      const lines = wrapTextToWidth(plainText, fullTextWidth, 9, false)
      for (let idx = 0; idx < lines.length; idx++) {
        checkPageBreak(12)
        const isLast = idx === lines.length - 1
        renderLine(
          commands,
          lines[idx]!,
          margin,
          y,
          fullTextWidth,
          9,
          '/F2',
          isLast,
          '0.1 0.1 0.1 rg'
        )
        y -= 11.5
      }
      y -= 4
    } else if (
      lowerTitle.includes('experience') ||
      lowerTitle.includes('employment') ||
      lowerTitle.includes('work') ||
      lowerTitle.includes('education')
    ) {
      const subheadings = sec.content.split(/\\resumeSubheading/g).slice(1)
      for (const sh of subheadings) {
        checkPageBreak(32)
        const args = extractSubheadingArgs(sh)

        const org = args[0] || ''
        const topEnd = args[1] || ''
        let roleOrDegree = args[2] || ''
        let bottomEnd = args[3] || ''

        // Collect all bullets inside this subheading
        const allItems = extractResumeItems(sh)

        // Cleanup: If role/title was mistakenly duplicated as company name
        // (e.g. Capgemini / Capgemini), recover role from first bullet
        if (
          org &&
          roleOrDegree &&
          roleOrDegree.trim().toLowerCase() === org.trim().toLowerCase() &&
          allItems.length > 0
        ) {
          const first = allItems[0]!
          if (
            /engineer|developer|consultant|intern|lead|manager|analyst|trainee|architect|specialist/i.test(
              first
            ) ||
            first.includes('--')
          ) {
            const split = first.split(
              /\s*--\s*|\s*,\s*(?=[A-Z][a-zA-Z\s]+(?:India|USA|Remote|UK|\b[A-Z]{2}\b))/
            )
            if (split.length >= 2) {
              roleOrDegree = split
                .slice(0, split.length - 1)
                .join(' - ')
                .trim()
              bottomEnd = split[split.length - 1]?.trim() || bottomEnd
            } else {
              roleOrDegree = first.trim()
            }
            allItems.shift() // remove the promoted title bullet
          }
        }

        // Line 1: Organization (Bold, Left) & TopEnd (Regular, Right-aligned at rightMarginX)
        commands.push('BT')
        commands.push('/F1 9.5 Tf')
        commands.push('0 0 0 rg')
        commands.push(`${margin} ${y} Td`)
        commands.push(`(${sanitizePdfText(org)}) Tj`)
        commands.push('ET')

        if (topEnd) {
          const topWidthEst = measureTimesWidth(topEnd, 8.5, false)
          const topX = Math.round(rightMarginX - topWidthEst)
          commands.push('BT')
          commands.push('/F2 8.5 Tf')
          commands.push('0.15 0.15 0.15 rg')
          commands.push(`${topX} ${y} Td`)
          commands.push(`(${sanitizePdfText(topEnd)}) Tj`)
          commands.push('ET')
        }
        y -= 11

        // Line 2: Role or Degree (Italic, Left) & BottomEnd (Italic, Right-aligned at rightMarginX)
        if (roleOrDegree || bottomEnd) {
          commands.push('BT')
          commands.push('/F3 9 Tf')
          commands.push('0.1 0.1 0.1 rg')
          commands.push(`${margin} ${y} Td`)
          commands.push(`(${sanitizePdfText(roleOrDegree)}) Tj`)
          commands.push('ET')

          if (bottomEnd) {
            const botWidthEst = measureTimesWidth(bottomEnd, 8.5, false)
            const botX = Math.round(rightMarginX - botWidthEst)
            commands.push('BT')
            commands.push('/F3 8.5 Tf')
            commands.push('0.2 0.2 0.2 rg')
            commands.push(`${botX} ${y} Td`)
            commands.push(`(${sanitizePdfText(bottomEnd)}) Tj`)
            commands.push('ET')
          }
          y -= 11
        }

        // Bullets: Full width (528 pt) with hanging indent and full justification
        const bulletTextWidth = fullTextWidth - 12 // 528 pt
        for (const bulletRaw of allItems) {
          const bLines = wrapTextToWidth(bulletRaw, bulletTextWidth, 8.5, false)
          for (let i = 0; i < bLines.length; i++) {
            const lineText = bLines[i] ?? ''
            checkPageBreak(12)
            const isLast = i === bLines.length - 1

            if (i === 0) {
              // Draw bullet glyph at margin + 2
              commands.push('BT')
              commands.push('/F2 8.5 Tf')
              commands.push('0.1 0.1 0.1 rg')
              commands.push(`${margin + 2} ${y} Td`)
              commands.push(`(\\225) Tj`)
              commands.push('ET')

              // Draw text line at margin + 12
              renderLine(
                commands,
                lineText,
                margin + 12,
                y,
                bulletTextWidth,
                8.5,
                '/F2',
                isLast,
                '0.15 0.15 0.15 rg'
              )
            } else {
              // Continuation line indented at margin + 12
              renderLine(
                commands,
                lineText,
                margin + 12,
                y,
                bulletTextWidth,
                8.5,
                '/F2',
                isLast,
                '0.15 0.15 0.15 rg'
              )
            }
            y -= 11
          }
          y -= 1
        }
        y -= 3
      }
    } else if (lowerTitle.includes('project')) {
      const projBlocks = sec.content.split(/\\resumeProjectHeading/g).slice(1)
      for (const pb of projBlocks) {
        checkPageBreak(25)
        const args = extractSubheadingArgs(pb)
        const headerLeft = args[0] || ''
        const headerRight = args[1] || ''

        commands.push('BT')
        commands.push('/F1 9 Tf')
        commands.push('0 0 0 rg')
        commands.push(`${margin} ${y} Td`)
        commands.push(`(${sanitizePdfText(headerLeft)}) Tj`)
        commands.push('ET')

        if (headerRight) {
          const rWidth = measureTimesWidth(headerRight, 8.5, false)
          const rx = Math.round(rightMarginX - rWidth)
          commands.push('BT')
          commands.push('/F3 8.5 Tf')
          commands.push('0.2 0.2 0.2 rg')
          commands.push(`${rx} ${y} Td`)
          commands.push(`(${sanitizePdfText(headerRight)}) Tj`)
          commands.push('ET')
        }
        y -= 11

        // Bullets
        const bulletTextWidth = fullTextWidth - 12
        for (const bulletRaw of extractResumeItems(pb)) {
          const bLines = wrapTextToWidth(bulletRaw, bulletTextWidth, 8.5, false)
          for (let i = 0; i < bLines.length; i++) {
            const lineText = bLines[i] ?? ''
            checkPageBreak(12)
            const isLast = i === bLines.length - 1

            if (i === 0) {
              commands.push('BT')
              commands.push('/F2 8.5 Tf')
              commands.push('0.1 0.1 0.1 rg')
              commands.push(`${margin + 2} ${y} Td`)
              commands.push(`(\\225) Tj`)
              commands.push('ET')

              renderLine(
                commands,
                lineText,
                margin + 12,
                y,
                bulletTextWidth,
                8.5,
                '/F2',
                isLast,
                '0.15 0.15 0.15 rg'
              )
            } else {
              renderLine(
                commands,
                lineText,
                margin + 12,
                y,
                bulletTextWidth,
                8.5,
                '/F2',
                isLast,
                '0.15 0.15 0.15 rg'
              )
            }
            y -= 11
          }
          y -= 1
        }
        y -= 3
      }
    } else if (lowerTitle.includes('skill')) {
      // Skills: each category spans full 528 pt width
      const bulletTextWidth = fullTextWidth - 12
      for (const raw of extractResumeItems(sec.content)) {
        const sLines = wrapTextToWidth(raw, bulletTextWidth, 8.5, false)
        for (let i = 0; i < sLines.length; i++) {
          const lineText = sLines[i] ?? ''
          checkPageBreak(12)
          const isLast = i === sLines.length - 1

          if (i === 0) {
            commands.push('BT')
            commands.push('/F2 8.5 Tf')
            commands.push('0.1 0.1 0.1 rg')
            commands.push(`${margin + 2} ${y} Td`)
            commands.push(`(\\225) Tj`)
            commands.push('ET')

            renderLine(
              commands,
              lineText,
              margin + 12,
              y,
              bulletTextWidth,
              8.5,
              '/F2',
              isLast,
              '0.15 0.15 0.15 rg'
            )
          } else {
            renderLine(
              commands,
              lineText,
              margin + 12,
              y,
              bulletTextWidth,
              8.5,
              '/F2',
              isLast,
              '0.15 0.15 0.15 rg'
            )
          }
          y -= 11
        }
        y -= 1
      }
      y -= 3
    } else {
      // General sections (Achievements, Certifications, etc.)
      const generalItems = extractResumeItems(sec.content)
      const foundItems = generalItems.length > 0
      const bulletTextWidth = fullTextWidth - 12
      for (const text of generalItems) {
        const lines = wrapTextToWidth(text, bulletTextWidth, 8.5, false)
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i] ?? ''
          checkPageBreak(12)
          const isLast = i === lines.length - 1

          if (i === 0) {
            commands.push('BT')
            commands.push('/F2 8.5 Tf')
            commands.push('0.1 0.1 0.1 rg')
            commands.push(`${margin + 2} ${y} Td`)
            commands.push(`(\\225) Tj`)
            commands.push('ET')

            renderLine(
              commands,
              line,
              margin + 12,
              y,
              bulletTextWidth,
              8.5,
              '/F2',
              isLast,
              '0.15 0.15 0.15 rg'
            )
          } else {
            renderLine(
              commands,
              line,
              margin + 12,
              y,
              bulletTextWidth,
              8.5,
              '/F2',
              isLast,
              '0.15 0.15 0.15 rg'
            )
          }
          y -= 11
        }
        y -= 1
      }

      if (!foundItems) {
        const plainText = cleanLatexFormatting(sec.content)
        const lines = wrapTextToWidth(plainText, fullTextWidth, 8.5, false)
        for (let idx = 0; idx < lines.length; idx++) {
          checkPageBreak(12)
          const isLast = idx === lines.length - 1
          renderLine(
            commands,
            lines[idx]!,
            margin,
            y,
            fullTextWidth,
            8.5,
            '/F2',
            isLast,
            '0.15 0.15 0.15 rg'
          )
          y -= 11
        }
      }
      y -= 3
    }
  }

  // Push final page
  if (commands.length > 0) {
    pages.push(commands.join('\n'))
  }

  // 5. Build PDF 1.4 Binary Document
  const numPages = Math.max(1, pages.length)
  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []

  const pageObjIds: number[] = []
  for (let i = 0; i < numPages; i++) {
    pageObjIds.push(6 + i * 2)
  }

  // 1 0 obj: Catalog
  offsets.push(Buffer.byteLength(pdf, 'utf8'))
  pdf += '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n'

  // 2 0 obj: Pages
  offsets.push(Buffer.byteLength(pdf, 'utf8'))
  const kidsStr = pageObjIds.map((id) => `${id} 0 R`).join(' ')
  pdf += `2 0 obj\n<< /Type /Pages /Kids [${kidsStr}] /Count ${numPages} >>\nendobj\n`

  // 3 0 obj: Font F1 (Times-Bold for serif LaTeX look)
  offsets.push(Buffer.byteLength(pdf, 'utf8'))
  pdf +=
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>\nendobj\n'

  // 4 0 obj: Font F2 (Times-Roman)
  offsets.push(Buffer.byteLength(pdf, 'utf8'))
  pdf +=
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>\nendobj\n'

  // 5 0 obj: Font F3 (Times-Italic)
  offsets.push(Buffer.byteLength(pdf, 'utf8'))
  pdf +=
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>\nendobj\n'

  // Page and Content Stream Objects
  for (let i = 0; i < numPages; i++) {
    const pageId = pageObjIds[i] ?? 6 + i * 2
    const streamId = pageId + 1
    const streamContent = pages[i] || 'BT /F1 12 Tf 50 700 Td (Resume) ET'
    const streamLen = Buffer.byteLength(streamContent, 'utf8')

    // Page object with Font Resources
    offsets.push(Buffer.byteLength(pdf, 'utf8'))
    pdf += `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${streamId} 0 R >>\nendobj\n`

    // Stream object
    offsets.push(Buffer.byteLength(pdf, 'utf8'))
    pdf += `${streamId} 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamContent}\nendstream\nendobj\n`
  }

  const totalObjects = 5 + numPages * 2
  const startxref = Buffer.byteLength(pdf, 'utf8')
  pdf += `xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`
  for (const off of offsets) {
    pdf += String(off).padStart(10, '0') + ' 00000 n \n'
  }
  pdf += `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${startxref}\n%%EOF\n`

  return {
    pdfBuffer: Buffer.from(pdf, 'utf8'),
    pageCount: numPages,
  }
}
