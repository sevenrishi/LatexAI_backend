/**
 * Deedy-Style High-Density Tech LaTeX Template.
 * Single-column ATS-safe adaptation of the classic Deedy-Resume for CS grads & engineers.
 */

export const DEEDY_COMPACT_TEMPLATE_ID = 'tpl_deedy_compact'
export const DEEDY_COMPACT_TEMPLATE_NAME = 'Deedy High-Density Tech'
export const DEEDY_COMPACT_TEMPLATE_DESCRIPTION =
  'Space-efficient, ATS-safe single-column adaptation of Deedy-Resume built for CS students, interns, and engineers with dense projects.'

export const DEEDY_COMPACT_LATEX_CODE = `\\documentclass[letterpaper,10pt]{article}

\\usepackage[T1]{fontenc}
\\usepackage{lmodern}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{xcolor}
\\usepackage{geometry}
\\input{glyphtounicode}

\\geometry{left=0.42in,top=0.38in,right=0.42in,bottom=0.38in}

\\definecolor{deedygray}{RGB}{90, 90, 90}

\\pagestyle{empty}
\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\pdfgentounicode=1

% Crisp uppercase tracked section headers
\\titleformat{\\section}{
  \\vspace{-5pt}\\sffamily\\bfseries\\uppercase\\raggedright\\normalsize
}{}{0em}{}[\\color{deedygray}\\titlerule \\vspace{-6pt}]

% Required section renderer macros
\\newcommand{\\resumeItem}[1]{
  \\item\\footnotesize{{#1 \\vspace{-2pt}}}
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
  \\begin{tabular*}{\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
    \\textbf{\\small#1} & \\footnotesize\\color{deedygray}#2 \\\\
    \\textit{\\footnotesize#3} & \\textit{\\footnotesize\\color{deedygray} #4} \\\\
  \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
  \\item
  \\begin{tabular*}{\\textwidth}{l@{\\extracolsep{\\fill}}r}
    \\footnotesize#1 & \\footnotesize\\color{deedygray}#2 \\\\
  \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.08in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}[leftmargin=0.16in]}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

\\begin{document}

%----------HEADER----------
\\begin{center}
  {\\Huge \\sffamily {{FULL_NAME}}} \\\\ \\vspace{2pt}
  {\\small \\color{deedygray} {{HEADLINE}}} \\\\ \\vspace{2pt}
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
