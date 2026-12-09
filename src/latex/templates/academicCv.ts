/**
 * Academic & Research Scholar LaTeX CV Template.
 * Clean, scholarly multi-page compatible layout for PhDs, postdocs, and researchers.
 */

export const ACADEMIC_CV_TEMPLATE_ID = 'tpl_academic_cv'
export const ACADEMIC_CV_TEMPLATE_NAME = 'Academic & Research CV'
export const ACADEMIC_CV_TEMPLATE_DESCRIPTION =
  'Scholarly CV layout with comfortable 11pt Computer Modern typography and navy section accents for researchers, PhDs, and faculty.'

export const ACADEMIC_CV_LATEX_CODE = `\\documentclass[letterpaper,11pt]{article}

\\usepackage[T1]{fontenc}
\\usepackage{lmodern}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{xcolor}
\\usepackage{geometry}
\\input{glyphtounicode}

\\geometry{left=0.65in,top=0.6in,right=0.65in,bottom=0.6in}

\\definecolor{academicnavy}{RGB}{24, 58, 99}

\\pagestyle{empty}
\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\pdfgentounicode=1

% Scholarly section formatting
\\titleformat{\\section}{
  \\vspace{-2pt}\\color{academicnavy}\\bfseries\\large\\raggedright
}{}{0em}{}[\\color{academicnavy}\\titlerule \\vspace{-4pt}]

% Required section renderer macros
\\newcommand{\\resumeItem}[1]{
  \\item\\small{{#1 \\vspace{-1pt}}}
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-1pt}\\item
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
\\newcommand{\\resumeItemListStart}{\\begin{itemize}[leftmargin=0.2in]}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-3pt}}

\\begin{document}

%----------HEADER----------
\\begin{center}
  {\\Huge \\bfseries \\color{academicnavy} {{FULL_NAME}}} \\\\ \\vspace{3pt}
  {\\normalsize \\textit{{{HEADLINE}}}} \\\\ \\vspace{3pt}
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
