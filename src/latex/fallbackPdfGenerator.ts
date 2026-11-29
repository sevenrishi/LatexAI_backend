/**
 * High-fidelity Fallback PDF Generator.
 * Parses rendered LaTeX resume templates (Jake Gutierrez / standard single-column formats)
 * and produces clean, beautifully formatted standard-compliant PDF 1.4 documents
 * with built-in Type 1 fonts (Helvetica, Helvetica-Bold, Helvetica-Oblique).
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

function wordWrap(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let current = ''
  for (const w of words) {
    if (!w) continue
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim()
    } else {
      if (current) lines.push(current)
      current = w
    }
  }
  if (current) lines.push(current)
  return lines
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

interface ParsedSection {
  title: string
  content: string
}

export function generateFallbackPdf(latex: string): {
  pdfBuffer: Buffer
  pageCount: number
} {
  // 0. Strip all LaTeX comments (% ...) so template annotations never leak into PDF text
  const cleanLatex = latex.replace(/(^|[^\\])%.*$/gm, '$1')

  // 1. Extract Candidate Name (Clean without \scshape or \Huge)
  const nameMatch =
    cleanLatex.match(/\\begin\{center\}[\s\S]*?\{\\Huge\s+\\textbf\{([^}]+)\}\}/i) ||
    cleanLatex.match(/\\begin\{center\}[\s\S]*?\\textbf\{\\Huge\s+([^}]+)\}/i) ||
    cleanLatex.match(/\{\\Huge\s+\\textbf\{([^}]+)\}\}/i) ||
    cleanLatex.match(/\\textbf\{\\Huge\s+([^}]+)\}/i) ||
    cleanLatex.match(/\{\\Huge\s+([^}]+)\}/i) ||
    cleanLatex.match(/\\textbf\{([^}]+)\}/i)
  const rawCandidateName = nameMatch && nameMatch[1] ? nameMatch[1] : 'Resume'
  const candidateName = cleanLatexFormatting(rawCandidateName)

  // 2. Extract Contact and Social Links
  const contactParts: string[] = []
  const phoneMatch = cleanLatex.match(/\+?\d{1,4}[-.\s]?\(?\d{2,4}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)
  if (phoneMatch) contactParts.push(phoneMatch[0].trim())

  const emailMatch =
    cleanLatex.match(/mailto:([^}]+)/) ||
    cleanLatex.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/)
  if (emailMatch && emailMatch[1]) contactParts.push(emailMatch[1].trim())

  // LinkedIn link
  const linkedinMatch = cleanLatex.match(/linkedin\.com\/in\/[\w-]+/i)
  if (linkedinMatch) {
    contactParts.push(linkedinMatch[0].trim())
  } else if (cleanLatex.includes('linkedin.com')) {
    contactParts.push('linkedin.com')
  }

  // GitHub link
  const githubMatch = cleanLatex.match(/github\.com\/[\w-]+/i)
  if (githubMatch) {
    contactParts.push(githubMatch[0].trim())
  } else if (cleanLatex.includes('github.com')) {
    contactParts.push('github.com')
  }

  // 3. Extract Sections cleanly
  const sections: ParsedSection[] = []
  const sectionRegex = /\\section\{([^}]+)\}([\s\S]*?)(?=\\section\{|\\end\{document\}|$)/gi
  let secMatch: RegExpExecArray | null
  while ((secMatch = sectionRegex.exec(cleanLatex)) !== null) {
    if (secMatch[1] && secMatch[2]) {
      sections.push({
        title: cleanLatexFormatting(secMatch[1]).trim(),
        content: secMatch[2].trim(),
      })
    }
  }

  // 4. Drawing and Layout Engine
  const pages: string[] = []
  let commands: string[] = []
  let y = 754
  const margin = 36
  const pageWidth = 612
  const pageHeight = 792
  const bottomLimit = 38

  function startNewPage() {
    if (commands.length > 0) {
      pages.push(commands.join('\n'))
    }
    commands = []
    y = 754
  }

  function checkPageBreak(needed: number) {
    if (y - needed < bottomLimit) {
      startNewPage()
    }
  }

  // Header on Page 1: Centered Candidate Name
  const nameWidthEst = candidateName.length * 9.2
  const nameX = Math.max(margin, Math.round((pageWidth - nameWidthEst) / 2))

  commands.push('BT')
  commands.push('/F1 18 Tf')
  commands.push('0 0 0 rg')
  commands.push(`${nameX} ${y} Td`)
  commands.push(`(${sanitizePdfText(candidateName)}) Tj`)
  commands.push('ET')
  y -= 16

  // Centered Contact Details Row
  if (contactParts.length > 0) {
    const contactLine = contactParts.join('  |  ')
    const contactWidthEst = contactLine.length * 4.6
    const contactX = Math.max(margin, Math.round((pageWidth - contactWidthEst) / 2))

    commands.push('BT')
    commands.push('/F2 8.5 Tf')
    commands.push('0.2 0.2 0.2 rg')
    commands.push(`${contactX} ${y} Td`)
    commands.push(`(${sanitizePdfText(contactLine)}) Tj`)
    commands.push('ET')
    y -= 14
  }

  // Render Each Section
  for (const sec of sections) {
    checkPageBreak(38)

    // Section title
    commands.push('BT')
    commands.push('/F1 10.5 Tf')
    commands.push('0.05 0.05 0.05 rg')
    commands.push(`${margin} ${y} Td`)
    commands.push(`(${sanitizePdfText(sec.title.toUpperCase())}) Tj`)
    commands.push('ET')
    y -= 3

    // Section underline divider rule (full text width)
    commands.push(`0.75 w 0 0 0 RG ${margin} ${y} m ${pageWidth - margin} ${y} l S`)
    y -= 10

    const lowerTitle = sec.title.toLowerCase()

    if (
      lowerTitle.includes('summary') ||
      lowerTitle.includes('profile') ||
      lowerTitle.includes('about')
    ) {
      const plainText = cleanLatexFormatting(sec.content)
      const lines = wordWrap(plainText, 94)
      for (const line of lines) {
        checkPageBreak(12)
        commands.push('BT')
        commands.push('/F2 9 Tf')
        commands.push('0.15 0.15 0.15 rg')
        commands.push(`${margin} ${y} Td`)
        commands.push(`(${sanitizePdfText(line)}) Tj`)
        commands.push('ET')
        y -= 11.5
      }
      y -= 5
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

        // In Jake Gutierrez Resume:
        // Experience: {Company}{Date Range}{Title}{Location}
        // Education: {Institution}{Location}{Degree}{Date Range}
        const org = args[0] || ''
        const topEnd = args[1] || ''
        const roleOrDegree = args[2] || ''
        const bottomEnd = args[3] || ''

        // Line 1: Organization (Bold, Left) & TopEnd (Regular, Right)
        commands.push('BT')
        commands.push('/F1 9.5 Tf')
        commands.push('0 0 0 rg')
        commands.push(`${margin} ${y} Td`)
        commands.push(`(${sanitizePdfText(org)}) Tj`)
        commands.push('ET')

        if (topEnd) {
          const topWidthEst = topEnd.length * 5.2
          const topX = Math.max(margin + 200, Math.round(pageWidth - margin - topWidthEst))
          commands.push('BT')
          commands.push('/F2 8.5 Tf')
          commands.push('0.2 0.2 0.2 rg')
          commands.push(`${topX} ${y} Td`)
          commands.push(`(${sanitizePdfText(topEnd)}) Tj`)
          commands.push('ET')
        }
        y -= 11

        // Line 2: Role or Degree (Oblique, Left) & BottomEnd (Oblique/Regular, Right)
        if (roleOrDegree || bottomEnd) {
          commands.push('BT')
          commands.push('/F3 9 Tf')
          commands.push('0.15 0.15 0.15 rg')
          commands.push(`${margin} ${y} Td`)
          commands.push(`(${sanitizePdfText(roleOrDegree)}) Tj`)
          commands.push('ET')

          if (bottomEnd) {
            const botWidthEst = bottomEnd.length * 5.0
            const botX = Math.max(margin + 200, Math.round(pageWidth - margin - botWidthEst))
            commands.push('BT')
            commands.push('/F3 8.5 Tf')
            commands.push('0.25 0.25 0.25 rg')
            commands.push(`${botX} ${y} Td`)
            commands.push(`(${sanitizePdfText(bottomEnd)}) Tj`)
            commands.push('ET')
          }
          y -= 11
        }

        // Bullets for this entry
        const itemRe = /\\resumeItem\{([\s\S]*?)\}/g
        let im: RegExpExecArray | null
        while ((im = itemRe.exec(sh)) !== null) {
          if (!im[1]) continue
          const bulletRaw = cleanLatexFormatting(im[1])
          const bLines = wordWrap(bulletRaw, 88)
          for (let i = 0; i < bLines.length; i++) {
            const lineText = bLines[i] ?? ''
            checkPageBreak(12)
            commands.push('BT')
            commands.push('/F2 8.5 Tf')
            commands.push('0.15 0.15 0.15 rg')
            if (i === 0) {
              commands.push(`${margin + 4} ${y} Td`)
              commands.push(`(\\225   ${sanitizePdfText(lineText)}) Tj`)
            } else {
              commands.push(`${margin + 14} ${y} Td`)
              commands.push(`(${sanitizePdfText(lineText)}) Tj`)
            }
            commands.push('ET')
            y -= 11
          }
          y -= 1.5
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
          const rWidth = headerRight.length * 5.2
          const rx = Math.max(margin + 200, Math.round(pageWidth - margin - rWidth))
          commands.push('BT')
          commands.push('/F3 8.5 Tf')
          commands.push('0.2 0.2 0.2 rg')
          commands.push(`${rx} ${y} Td`)
          commands.push(`(${sanitizePdfText(headerRight)}) Tj`)
          commands.push('ET')
        }
        y -= 11

        // Bullets
        const itemRe = /\\resumeItem\{([\s\S]*?)\}/g
        let im: RegExpExecArray | null
        while ((im = itemRe.exec(pb)) !== null) {
          if (!im[1]) continue
          const bulletRaw = cleanLatexFormatting(im[1])
          const bLines = wordWrap(bulletRaw, 88)
          for (let i = 0; i < bLines.length; i++) {
            const lineText = bLines[i] ?? ''
            checkPageBreak(12)
            commands.push('BT')
            commands.push('/F2 8.5 Tf')
            commands.push('0.15 0.15 0.15 rg')
            if (i === 0) {
              commands.push(`${margin + 4} ${y} Td`)
              commands.push(`(\\225   ${sanitizePdfText(lineText)}) Tj`)
            } else {
              commands.push(`${margin + 14} ${y} Td`)
              commands.push(`(${sanitizePdfText(lineText)}) Tj`)
            }
            commands.push('ET')
            y -= 11
          }
          y -= 1.5
        }
        y -= 3
      }
    } else if (lowerTitle.includes('skill')) {
      // Skills: each \resumeItem is a category
      const itemRe = /\\resumeItem\{([\s\S]*?)\}/g
      let im: RegExpExecArray | null
      while ((im = itemRe.exec(sec.content)) !== null) {
        if (!im[1]) continue
        const raw = cleanLatexFormatting(im[1])
        const sLines = wordWrap(raw, 92)
        for (let i = 0; i < sLines.length; i++) {
          const lineText = sLines[i] ?? ''
          checkPageBreak(12)
          commands.push('BT')
          commands.push('/F2 8.5 Tf')
          commands.push('0.15 0.15 0.15 rg')
          if (i === 0) {
            commands.push(`${margin + 4} ${y} Td`)
            commands.push(`(\\225   ${sanitizePdfText(lineText)}) Tj`)
          } else {
            commands.push(`${margin + 14} ${y} Td`)
            commands.push(`(${sanitizePdfText(lineText)}) Tj`)
          }
          commands.push('ET')
          y -= 11
        }
        y -= 1.5
      }
      y -= 3
    } else {
      // General sections (Achievements, Certifications, etc.)
      const itemRe = /\\resumeItem\{([\s\S]*?)\}/g
      let im: RegExpExecArray | null
      let foundItems = false
      while ((im = itemRe.exec(sec.content)) !== null) {
        if (!im[1]) continue
        foundItems = true
        const text = cleanLatexFormatting(im[1])
        const lines = wordWrap(text, 90)
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i] ?? ''
          checkPageBreak(12)
          commands.push('BT')
          commands.push('/F2 8.5 Tf')
          commands.push('0.15 0.15 0.15 rg')
          if (i === 0) {
            commands.push(`${margin + 4} ${y} Td`)
            commands.push(`(\\225   ${sanitizePdfText(line)}) Tj`)
          } else {
            commands.push(`${margin + 14} ${y} Td`)
            commands.push(`(${sanitizePdfText(line)}) Tj`)
          }
          commands.push('ET')
          y -= 11
        }
        y -= 1.5
      }

      if (!foundItems) {
        const plainText = cleanLatexFormatting(sec.content)
        const lines = wordWrap(plainText, 94)
        for (const line of lines) {
          checkPageBreak(12)
          commands.push('BT')
          commands.push('/F2 8.5 Tf')
          commands.push('0.15 0.15 0.15 rg')
          commands.push(`${margin} ${y} Td`)
          commands.push(`(${sanitizePdfText(line)}) Tj`)
          commands.push('ET')
          y -= 11.5
        }
      }
      y -= 4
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
