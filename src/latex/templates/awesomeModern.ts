/**
 * Awesome-CV Inspired Modern ATS LaTeX Template.
 * Single-column pdflatex-safe adaptation of the popular Awesome-CV aesthetic.
 */

export const AWESOME_MODERN_TEMPLATE_ID = 'tpl_awesome_modern'
export const AWESOME_MODERN_TEMPLATE_NAME = 'Awesome-CV Modern'
export const AWESOME_MODERN_TEMPLATE_DESCRIPTION =
  'ATS-safe adaptation of the popular Awesome-CV design with clean sans-serif typography, slate-teal accents, and crisp hierarchy.'

export const AWESOME_MODERN_LATEX_CODE = `\\documentclass[letterpaper,10pt]{article}

\\usepackage[T1]{fontenc}
\\usepackage[scaled=0.95]{helvet}
\\renewcommand{\\familydefault}{\\sfdefault}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{xcolor}
\\usepackage{geometry}
\\input{glyphtounicode}

\\geometry{left=0.55in,top=0.5in,right=0.55in,bottom=0.5in}

\\definecolor{accentteal}{RGB}{15, 118, 110}
\\definecolor{mutedslate}{RGB}{71, 85, 105}

\\pagestyle{empty}
\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\pdfgentounicode=1

% Modern accented section formatting
\\titleformat{\\section}{
  \\vspace{-3pt}\\color{accentteal}\\bfseries\\large\\raggedright
}{}{0em}{}[\\color{accentteal!60}\\titlerule \\vspace{-5pt}]

% Required section renderer macros
\\newcommand{\\resumeItem}[1]{
  \\item\\small{{#1 \\vspace{-2pt}}}
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
  \\begin{tabular*}{\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
    \\textbf{#1} & \\color{mutedslate}\\small #2 \\\\
    \\textit{\\small#3} & \\textit{\\small\\color{mutedslate} #4} \\\\
  \\end{tabular*}\\vspace{-6pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
  \\item
  \\begin{tabular*}{\\textwidth}{l@{\\extracolsep{\\fill}}r}
    \\small#1 & \\color{mutedslate}\\small #2 \\\\
  \\end{tabular*}\\vspace{-6pt}
}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.12in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}[leftmargin=0.18in]}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-4pt}}

\\begin{document}

%----------HEADER----------
\\begin{flushleft}
  {\\Huge \\bfseries {{FULL_NAME}}} \\\\ \\vspace{3pt}
  {\\normalsize \\color{accentteal} \\textbf{{{HEADLINE}}}} \\\\ \\vspace{4pt}
  \\small \\color{mutedslate} {{LINKS_BLOCK}}
\\end{flushleft}
\\vspace{-2pt}

{{SUMMARY_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{PROJECTS_BLOCK}}

{{SKILLS_BLOCK}}

{{EDUCATION_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

\\end{document}
`
