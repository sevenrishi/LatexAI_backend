/**
 * Harvard Classic ATS LaTeX Template.
 * Inspired by Harvard OCS / MBB Consulting single-column standard.
 */

export const HARVARD_CLASSIC_TEMPLATE_ID = 'tpl_harvard_classic'
export const HARVARD_CLASSIC_TEMPLATE_NAME = 'Harvard Classic ATS'
export const HARVARD_CLASSIC_TEMPLATE_DESCRIPTION =
  'Timeless Ivy League & consulting single-column format with Times typography, crisp section rules, and maximum ATS parser accuracy.'

export const HARVARD_CLASSIC_LATEX_CODE = `\\documentclass[letterpaper,10.5pt]{article}

\\usepackage[T1]{fontenc}
\\usepackage{mathptmx}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{geometry}
\\input{glyphtounicode}

\\geometry{left=0.6in,top=0.5in,right=0.6in,bottom=0.5in}

\\pagestyle{empty}
\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\pdfgentounicode=1

% Classic Harvard section formatting
\\titleformat{\\section}{
  \\vspace{-3pt}\\bfseries\\uppercase\\raggedright\\normalsize
}{}{0em}{}[\\titlerule \\vspace{-5pt}]

% Required section renderer macros
\\newcommand{\\resumeItem}[1]{
  \\item\\small{{#1 \\vspace{-2pt}}}
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
  \\begin{tabular*}{\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
    \\textbf{#1} & #2 \\\\
    \\textit{\\small#3} & \\textit{\\small #4} \\\\
  \\end{tabular*}\\vspace{-6pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
  \\item
  \\begin{tabular*}{\\textwidth}{l@{\\extracolsep{\\fill}}r}
    \\small#1 & #2 \\\\
  \\end{tabular*}\\vspace{-6pt}
}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.12in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}[leftmargin=0.18in]}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-4pt}}

\\begin{document}

%----------HEADER----------
\\begin{center}
  {\\LARGE \\bfseries \\MakeUppercase{{{FULL_NAME}}}} \\\\ \\vspace{3pt}
  \\small {{LINKS_BLOCK}}
\\end{center}

{{SUMMARY_BLOCK}}

{{EDUCATION_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{PROJECTS_BLOCK}}

{{SKILLS_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

\\end{document}
`
