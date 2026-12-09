/**
 * Executive & Leadership Brief LaTeX Template.
 * Editorial Palatino typography tailored for Staff+ engineers, EMs, Directors, and VPs.
 */

export const EXECUTIVE_LEAD_TEMPLATE_ID = 'tpl_executive_lead'
export const EXECUTIVE_LEAD_TEMPLATE_NAME = 'Executive & Leadership Brief'
export const EXECUTIVE_LEAD_TEMPLATE_DESCRIPTION =
  'Refined Palatino typography and balanced whitespace crafted for Engineering Managers, Staff+ Engineers, Directors, and VP candidates.'

export const EXECUTIVE_LEAD_LATEX_CODE = `\\documentclass[letterpaper,10.5pt]{article}

\\usepackage[T1]{fontenc}
\\usepackage{mathpazo}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{xcolor}
\\usepackage{geometry}
\\input{glyphtounicode}

\\geometry{left=0.65in,top=0.55in,right=0.65in,bottom=0.55in}

\\definecolor{execcharcoal}{RGB}{30, 41, 59}
\\definecolor{execgold}{RGB}{161, 98, 7}

\\pagestyle{empty}
\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\pdfgentounicode=1

% Editorial executive section formatting
\\titleformat{\\section}{
  \\vspace{-2pt}\\color{execcharcoal}\\bfseries\\scshape\\large\\raggedright
}{}{0em}{}[\\color{execgold}\\titlerule \\vspace{-4pt}]

% Required section renderer macros
\\newcommand{\\resumeItem}[1]{
  \\item\\small{{#1 \\vspace{-1.5pt}}}
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-1.5pt}\\item
  \\begin{tabular*}{\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
    \\textbf{#1} & #2 \\\\
    \\textit{\\small#3} & \\textit{\\small #4} \\\\
  \\end{tabular*}\\vspace{-5pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
  \\item
  \\begin{tabular*}{\\textwidth}{l@{\\extracolsep{\\fill}}r}
    \\small#1 & #2 \\\\
  \\end{tabular*}\\vspace{-5pt}
}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.14in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}[leftmargin=0.18in]}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-3pt}}

\\begin{document}

%----------HEADER----------
\\begin{flushleft}
  {\\Huge \\bfseries \\color{execcharcoal} {{FULL_NAME}}} \\\\ \\vspace{3pt}
  {\\normalsize \\color{execgold} \\textbf{{{HEADLINE}}}} \\\\ \\vspace{3pt}
  \\small {{LINKS_BLOCK}}
\\end{flushleft}

{{SUMMARY_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{SKILLS_BLOCK}}

{{EDUCATION_BLOCK}}

{{PROJECTS_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

\\end{document}
`
