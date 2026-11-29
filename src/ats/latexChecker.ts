/**
 * LaTeX Template Structure & ATS Compatibility Checker
 * Complies with task BE-5.05 with enterprise ATS compatibility standards.
 *
 * Scans LaTeX source code to detect constructs that frequently cause
 * parsing failures, scrambled text ordering, lost contact data, or
 * deceptive keyword stuffing flags in ATS systems.
 */

export interface LatexStructureIssue {
  code: string
  severity: 'error' | 'warning' | 'info'
  message: string
  deduction: number
}

export interface LatexStructureCheckResult {
  passed: boolean
  score: number
  hasTables: boolean
  hasColumns: boolean
  hasIcons: boolean
  hasComplexBoxes: boolean
  hasHeaderFooterIssues: boolean
  hasHiddenText?: boolean
  hasTinyFont?: boolean
  hasNarrowMargins?: boolean
  issues: LatexStructureIssue[]
  details: {
    tableCount: number
    columnCount: number
    iconCount: number
    hasHiddenText?: boolean
    hasTinyFont?: boolean
    hasNarrowMargins?: boolean
  }
}

/**
 * Inspects LaTeX code for ATS-unfriendly layout constructs and deceptive text risks (BE-5.05).
 */
export function checkLatexStructure(latexCode: string): LatexStructureCheckResult {
  if (!latexCode || typeof latexCode !== 'string') {
    return {
      passed: false,
      score: 50,
      hasTables: false,
      hasColumns: false,
      hasIcons: false,
      hasComplexBoxes: false,
      hasHeaderFooterIssues: false,
      hasHiddenText: false,
      hasTinyFont: false,
      hasNarrowMargins: false,
      issues: [
        {
          code: 'EMPTY_LATEX',
          severity: 'error',
          message: 'No LaTeX source code provided for ATS structural analysis.',
          deduction: 50,
        },
      ],
      details: { tableCount: 0, columnCount: 0, iconCount: 0 },
    }
  }

  const issues: LatexStructureIssue[] = []
  let deductionSum = 0

  // 1. Table Checks (\begin{tabular}, \begin{table}, tabularx, tabulary)
  const tableRegex = /\\begin\{(tabular|table|tabularx|tabulary)\}/g
  const tableMatches = latexCode.match(tableRegex) || []
  const hasTables = tableMatches.length > 0

  if (hasTables) {
    const deduction = Math.min(40, 20 + (tableMatches.length - 1) * 10)
    deductionSum += deduction
    issues.push({
      code: 'UNFRIENDLY_TABLES',
      severity: 'warning',
      message: `Detected ${tableMatches.length} LaTeX table construct(s). ATS parsers frequently scramble text across table columns. Prefer single-column list layouts.`,
      deduction,
    })
  }

  // 2. Multi-column checks (\begin{multicols}, \twocolumn, \begin{columns}, \begin{minipage})
  const columnRegex = /\\begin\{(multicols|columns)\}|\\twocolumn|\\begin\{minipage\}/g
  const columnMatches = latexCode.match(columnRegex) || []
  const hasColumns = columnMatches.length > 0

  if (hasColumns) {
    const deduction = Math.min(40, 20 + (columnMatches.length - 1) * 10)
    deductionSum += deduction
    issues.push({
      code: 'UNFRIENDLY_COLUMNS',
      severity: 'warning',
      message: `Detected multi-column or minipage structures. ATS robots parse documents horizontally line-by-line, which can interleave two parallel columns into gibberish.`,
      deduction,
    })
  }

  // 3. Icons and Graphics (\fa..., \fontawesome, \includegraphics, tikzpicture)
  const iconRegex = /\\fa[A-Z][a-zA-Z]*|\\faIcon|\\includegraphics|\\begin\{tikzpicture\}/g
  const iconMatches = latexCode.match(iconRegex) || []
  const hasIcons = iconMatches.length > 0

  if (hasIcons) {
    const deduction = Math.min(20, 10 + (iconMatches.length - 1) * 5)
    deductionSum += deduction
    issues.push({
      code: 'UNFRIENDLY_ICONS',
      severity: 'info',
      message: `Detected ${iconMatches.length} icon or graphic construct(s). Icons are stripped or converted to corrupted unicode characters by ATS parsers.`,
      deduction,
    })
  }

  // 4. Complex Colored Boxes (\begin{tcolorbox}, \colorbox, \fcolorbox)
  const boxRegex = /\\begin\{tcolorbox\}|\\colorbox\{|\\fcolorbox\{/g
  const boxMatches = latexCode.match(boxRegex) || []
  const hasComplexBoxes = boxMatches.length > 0

  if (hasComplexBoxes) {
    const deduction = 10
    deductionSum += deduction
    issues.push({
      code: 'COMPLEX_BOXES',
      severity: 'warning',
      message: `Detected colored boxes or callout frames. Text inside decorative containers is frequently ignored by ATS resume extractors.`,
      deduction,
    })
  }

  // 5. Header / Footer Contact Information Risk (\fancyhead, \fancyfoot)
  const headerFooterRegex = /\\fancyhead|\\fancyfoot|\\pagestyle\{fancy\}/g
  const hasHeaderFooterIssues = headerFooterRegex.test(latexCode)

  if (hasHeaderFooterIssues) {
    const deduction = 5
    deductionSum += deduction
    issues.push({
      code: 'HEADER_FOOTER_CONTENT',
      severity: 'info',
      message: `Detected custom headers or footers. Ensure key contact info is in the document body, as ATS algorithms routinely drop header and footer sections.`,
      deduction,
    })
  }

  // 6. Hidden / White Text Check (Deceptive ATS keyword stuffing check)
  // Flags \color{white}, \textcolor{white}, \textcolor[rgb]{1,1,1}, \color[gray]{1}
  const whiteTextRegex =
    /\\(?:text)?color(?:\[(?:rgb|gray)\])?\{(?:white|1(?:\.0+)?,1(?:\.0+)?,1(?:\.0+)?|1(?:\.0+)?)\}/i
  const hasHiddenText = whiteTextRegex.test(latexCode)

  if (hasHiddenText) {
    const deduction = 25
    deductionSum += deduction
    issues.push({
      code: 'HIDDEN_WHITE_TEXT',
      severity: 'error',
      message:
        'Detected white or invisible font styling. Modern ATS algorithms penalize invisible text techniques as deceptive keyword stuffing.',
      deduction,
    })
  }

  // 7. Tiny / Sub-8pt Font Sizes
  const tinyFontRegex = /\\tiny\b|\\fontsize\{[1-7](?:\.[0-9]+)?\}\{[0-9.]+\}/i
  const hasTinyFont = tinyFontRegex.test(latexCode)

  if (hasTinyFont) {
    const deduction = 10
    deductionSum += deduction
    issues.push({
      code: 'UNUSUALLY_TINY_FONT',
      severity: 'warning',
      message:
        'Detected sub-8pt or \\tiny font declarations. Extremely small text is often ignored or treated as noise artifacts by PDF extractors.',
      deduction,
    })
  }

  // 8. Narrow Margins Warning (< 0.35in / < 0.9cm)
  const narrowMarginRegex = /margin\s*=\s*(?:0\.[0-2][0-9]*in|0\.[1-8]cm)/i
  const hasNarrowMargins = narrowMarginRegex.test(latexCode)

  if (hasNarrowMargins) {
    const deduction = 5
    deductionSum += deduction
    issues.push({
      code: 'EXCESSIVELY_NARROW_MARGINS',
      severity: 'info',
      message:
        'Detected document margins under 0.35in. Very narrow margins risk edge clipping during recruiter PDF preview rendering.',
      deduction,
    })
  }

  const score = Math.max(0, 100 - deductionSum)
  const passed = score >= 70 && !hasTables && !hasColumns && !hasHiddenText

  return {
    passed,
    score,
    hasTables,
    hasColumns,
    hasIcons,
    hasComplexBoxes,
    hasHeaderFooterIssues,
    hasHiddenText,
    hasTinyFont,
    hasNarrowMargins,
    issues,
    details: {
      tableCount: tableMatches.length,
      columnCount: columnMatches.length,
      iconCount: iconMatches.length,
      hasHiddenText,
      hasTinyFont,
      hasNarrowMargins,
    },
  }
}
