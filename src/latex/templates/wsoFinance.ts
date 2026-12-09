/**
 * Wall Street Oasis (WSO) / Quantitative Finance LaTeX Template.
 * Hyper-conservative, high-density 1-page institutional finance format.
 */

export const WSO_FINANCE_TEMPLATE_ID = 'tpl_wso_finance'
export const WSO_FINANCE_TEMPLATE_NAME = 'Wall Street & Quant (WSO)'
export const WSO_FINANCE_TEMPLATE_DESCRIPTION =
  'High-density, conservative 1-page format modeled after Wall Street Oasis for investment banking, quant finance, and corporate strategy.'

export const WSO_FINANCE_LATEX_CODE = `\\documentclass[letterpaper,10pt]{article}

\\usepackage[T1]{fontenc}
\\usepackage{mathptmx}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{geometry}
\\input{glyphtounicode}

\\geometry{left=0.45in,top=0.4in,right=0.45in,bottom=0.4in}

\\pagestyle{empty}
\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\pdfgentounicode=1

% Tight institutional section formatting
\\titleformat{\\section}{
  \\vspace{-5pt}\\bfseries\\scshape\\raggedright\\normalsize
}{}{0em}{}[\\titlerule \\vspace{-6pt}]

% Required section renderer macros
\\newcommand{\\resumeItem}[1]{
  \\item\\footnotesize{{#1 \\vspace{-2pt}}}
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
  \\begin{tabular*}{\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
    \\textbf{\\small#1} & \\small#2 \\\\
    \\textit{\\footnotesize#3} & \\textit{\\footnotesize #4} \\\\
  \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
  \\item
  \\begin{tabular*}{\\textwidth}{l@{\\extracolsep{\\fill}}r}
    \\footnotesize#1 & \\footnotesize#2 \\\\
  \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.08in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}[leftmargin=0.16in]}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

\\begin{document}

%----------HEADER----------
\\begin{center}
  {\\Large \\bfseries {{FULL_NAME}}} \\\\ \\vspace{2pt}
  \\footnotesize {{LINKS_BLOCK}}
\\end{center}
\\vspace{-4pt}

{{EDUCATION_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{PROJECTS_BLOCK}}

{{SKILLS_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

{{SUMMARY_BLOCK}}

\\end{document}
`
