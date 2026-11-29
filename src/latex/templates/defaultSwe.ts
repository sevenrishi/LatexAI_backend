/**
 * Default ATS-Friendly Software Engineer LaTeX Template (Jake Gutierrez Resume variant).
 * Complies with task BE-3.03.
 *
 * Clean, classic single-column layout engineered specifically for ATS parser legibility
 * and top software engineering / tech roles.
 */

export const DEFAULT_SWE_TEMPLATE_ID = 'tpl_default_swe'
export const DEFAULT_SWE_TEMPLATE_NAME = 'Standard ATS Single Column'
export const DEFAULT_SWE_TEMPLATE_DESCRIPTION =
  'Clean, classic single-column layout engineered specifically for ATS parser legibility and top software engineering roles.'

export const DEFAULT_SWE_LATEX_CODE = `\\documentclass[letterpaper,10pt]{article}

\\usepackage[T1]{fontenc}
\\usepackage{lmodern}
\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

\\pagestyle{fancy}
\\fancyhf{}
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

% Adjust margins
\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1in}
\\addtolength{\\topmargin}{-.9in}
\\addtolength{\\topmargin}{10pt}
\\addtolength{\\textheight}{1.6in}

\\urlstyle{same}

\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

% Sections formatting
\\titleformat{\\section}{
  \\vspace{-4pt}\\scshape\\raggedright\\large
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-6pt}]

\\pdfgentounicode=1

% Custom commands
\\newcommand{\\resumeItem}[1]{
  \\item\\small{{#1 \\vspace{-2pt}}}
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
  \\begin{tabular*}{0.97\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
    \\textbf{#1} & #2 \\\\
    \\textit{\\small#3} & \\textit{\\small #4} \\\\
  \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
  \\item
  \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
    #1 & #2 \\\\
  \\end{tabular*}\\vspace{-7pt}
}

\\renewcommand\\labelitemii{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.15in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}

\\newcommand{\\resumeItemListStart}{\\begin{itemize}[leftmargin=*]}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

%-------------------------------------------
%%%%%%%%%%%%%%% RESUME STARTS HERE %%%%%%%%%%%%%%%%%%%%%%

\\begin{document}

%----------HEADING----------
\\begin{center}
    {\\Huge \\textbf{{{FULL_NAME}}}} \\\\
    \\vspace{4pt}
    \\small {{LINKS_BLOCK}}
\\end{center}

%-----------SUMMARY-----------
{{SUMMARY_BLOCK}}

%-----------TECHNICAL SKILLS-----------
{{SKILLS_BLOCK}}

%-----------EXPERIENCE-----------
{{EXPERIENCE_BLOCK}}

%-----------PROJECTS-----------
{{PROJECTS_BLOCK}}

%-----------EDUCATION-----------
{{EDUCATION_BLOCK}}

%-----------CERTIFICATIONS-----------
{{CERTIFICATIONS_BLOCK}}

\\end{document}
`
