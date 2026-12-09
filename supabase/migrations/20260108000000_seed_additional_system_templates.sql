-- Migration: Seed additional researched system LaTeX resume templates
-- Created: 2026-01-08

INSERT INTO public.templates (id, user_id, name, description, category, latex_code, is_system)
VALUES
(
  'tpl_harvard_classic',
  NULL,
  'Harvard Classic ATS',
  'Timeless Ivy League & consulting single-column format with Times typography, crisp section rules, and maximum ATS parser accuracy.',
  'corporate',
  $harvard$
\documentclass[letterpaper,10.5pt]{article}

\usepackage[T1]{fontenc}
\usepackage{mathptmx}
\usepackage[empty]{fullpage}
\usepackage{titlesec}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{geometry}
\input{glyphtounicode}

\geometry{left=0.6in,top=0.5in,right=0.6in,bottom=0.5in}

\pagestyle{empty}
\urlstyle{same}
\raggedbottom
\raggedright
\setlength{\tabcolsep}{0in}

\pdfgentounicode=1

% Classic Harvard section formatting
\titleformat{\section}{
  \vspace{-3pt}\bfseries\uppercase\raggedright\normalsize
}{}{0em}{}[\titlerule \vspace{-5pt}]

% Required section renderer macros
\newcommand{\resumeItem}[1]{
  \item\small{{#1 \vspace{-2pt}}}
}

\newcommand{\resumeSubheading}[4]{
  \vspace{-2pt}\item
  \begin{tabular*}{\textwidth}[t]{l@{\extracolsep{\fill}}r}
    \textbf{#1} & #2 \\
    \textit{\small#3} & \textit{\small #4} \\
  \end{tabular*}\vspace{-6pt}
}

\newcommand{\resumeProjectHeading}[2]{
  \item
  \begin{tabular*}{\textwidth}{l@{\extracolsep{\fill}}r}
    \small#1 & #2 \\
  \end{tabular*}\vspace{-6pt}
}

\newcommand{\resumeSubHeadingListStart}{\begin{itemize}[leftmargin=0.12in, label={}]}
\newcommand{\resumeSubHeadingListEnd}{\end{itemize}}
\newcommand{\resumeItemListStart}{\begin{itemize}[leftmargin=0.18in]}
\newcommand{\resumeItemListEnd}{\end{itemize}\vspace{-4pt}}

\begin{document}

%----------HEADER----------
\begin{center}
  {\LARGE \bfseries \MakeUppercase{{{FULL_NAME}}}} \\ \vspace{3pt}
  \small {{LINKS_BLOCK}}
\end{center}

{{SUMMARY_BLOCK}}

{{EDUCATION_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{PROJECTS_BLOCK}}

{{SKILLS_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

\end{document}
$harvard$,
  true
),
(
  'tpl_wso_finance',
  NULL,
  'Wall Street & Quant (WSO)',
  'High-density, conservative 1-page format modeled after Wall Street Oasis for investment banking, quant finance, and corporate strategy.',
  'finance',
  $wso$
\documentclass[letterpaper,10pt]{article}

\usepackage[T1]{fontenc}
\usepackage{mathptmx}
\usepackage[empty]{fullpage}
\usepackage{titlesec}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{geometry}
\input{glyphtounicode}

\geometry{left=0.45in,top=0.4in,right=0.45in,bottom=0.4in}

\pagestyle{empty}
\urlstyle{same}
\raggedbottom
\raggedright
\setlength{\tabcolsep}{0in}

\pdfgentounicode=1

% Tight institutional section formatting
\titleformat{\section}{
  \vspace{-5pt}\bfseries\scshape\raggedright\normalsize
}{}{0em}{}[\titlerule \vspace{-6pt}]

% Required section renderer macros
\newcommand{\resumeItem}[1]{
  \item\footnotesize{{#1 \vspace{-2pt}}}
}

\newcommand{\resumeSubheading}[4]{
  \vspace{-2pt}\item
  \begin{tabular*}{\textwidth}[t]{l@{\extracolsep{\fill}}r}
    \textbf{\small#1} & \small#2 \\
    \textit{\footnotesize#3} & \textit{\footnotesize #4} \\
  \end{tabular*}\vspace{-7pt}
}

\newcommand{\resumeProjectHeading}[2]{
  \item
  \begin{tabular*}{\textwidth}{l@{\extracolsep{\fill}}r}
    \footnotesize#1 & \footnotesize#2 \\
  \end{tabular*}\vspace{-7pt}
}

\newcommand{\resumeSubHeadingListStart}{\begin{itemize}[leftmargin=0.08in, label={}]}
\newcommand{\resumeSubHeadingListEnd}{\end{itemize}}
\newcommand{\resumeItemListStart}{\begin{itemize}[leftmargin=0.16in]}
\newcommand{\resumeItemListEnd}{\end{itemize}\vspace{-5pt}}

\begin{document}

%----------HEADER----------
\begin{center}
  {\Large \bfseries {{FULL_NAME}}} \\ \vspace{2pt}
  \footnotesize {{LINKS_BLOCK}}
\end{center}
\vspace{-4pt}

{{EDUCATION_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{PROJECTS_BLOCK}}

{{SKILLS_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

{{SUMMARY_BLOCK}}

\end{document}
$wso$,
  true
),
(
  'tpl_academic_cv',
  NULL,
  'Academic & Research CV',
  'Scholarly CV layout with comfortable 11pt Computer Modern typography and navy section accents for researchers, PhDs, and faculty.',
  'research',
  $academic$
\documentclass[letterpaper,11pt]{article}

\usepackage[T1]{fontenc}
\usepackage{lmodern}
\usepackage[empty]{fullpage}
\usepackage{titlesec}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{xcolor}
\usepackage{geometry}
\input{glyphtounicode}

\geometry{left=0.65in,top=0.6in,right=0.65in,bottom=0.6in}

\definecolor{academicnavy}{RGB}{24, 58, 99}

\pagestyle{empty}
\urlstyle{same}
\raggedbottom
\raggedright
\setlength{\tabcolsep}{0in}

\pdfgentounicode=1

% Scholarly section formatting
\titleformat{\section}{
  \vspace{-2pt}\color{academicnavy}\bfseries\large\raggedright
}{}{0em}{}[\color{academicnavy}\titlerule \vspace{-4pt}]

% Required section renderer macros
\newcommand{\resumeItem}[1]{
  \item\small{{#1 \vspace{-1pt}}}
}

\newcommand{\resumeSubheading}[4]{
  \vspace{-1pt}\item
  \begin{tabular*}{\textwidth}[t]{l@{\extracolsep{\fill}}r}
    \textbf{#1} & #2 \\
    \textit{\small#3} & \textit{\small #4} \\
  \end{tabular*}\vspace{-5pt}
}

\newcommand{\resumeProjectHeading}[2]{
  \item
  \begin{tabular*}{\textwidth}{l@{\extracolsep{\fill}}r}
    \small#1 & #2 \\
  \end{tabular*}\vspace{-5pt}
}

\newcommand{\resumeSubHeadingListStart}{\begin{itemize}[leftmargin=0.14in, label={}]}
\newcommand{\resumeSubHeadingListEnd}{\end{itemize}}
\newcommand{\resumeItemListStart}{\begin{itemize}[leftmargin=0.2in]}
\newcommand{\resumeItemListEnd}{\end{itemize}\vspace{-3pt}}

\begin{document}

%----------HEADER----------
\begin{center}
  {\Huge \bfseries \color{academicnavy} {{FULL_NAME}}} \\ \vspace{3pt}
  {\normalsize \textit{{{HEADLINE}}}} \\ \vspace{3pt}
  \small {{LINKS_BLOCK}}
\end{center}

{{SUMMARY_BLOCK}}

{{EDUCATION_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{PROJECTS_BLOCK}}

{{SKILLS_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

\end{document}
$academic$,
  true
),
(
  'tpl_awesome_modern',
  NULL,
  'Awesome-CV Modern',
  'ATS-safe adaptation of the popular Awesome-CV design with clean sans-serif typography, slate-teal accents, and crisp hierarchy.',
  'engineering',
  $awesome$
\documentclass[letterpaper,10pt]{article}

\usepackage[T1]{fontenc}
\usepackage[scaled=0.95]{helvet}
\renewcommand{\familydefault}{\sfdefault}
\usepackage[empty]{fullpage}
\usepackage{titlesec}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{xcolor}
\usepackage{geometry}
\input{glyphtounicode}

\geometry{left=0.55in,top=0.5in,right=0.55in,bottom=0.5in}

\definecolor{accentteal}{RGB}{15, 118, 110}
\definecolor{mutedslate}{RGB}{71, 85, 105}

\pagestyle{empty}
\urlstyle{same}
\raggedbottom
\raggedright
\setlength{\tabcolsep}{0in}

\pdfgentounicode=1

% Modern accented section formatting
\titleformat{\section}{
  \vspace{-3pt}\color{accentteal}\bfseries\large\raggedright
}{}{0em}{}[\color{accentteal!60}\titlerule \vspace{-5pt}]

% Required section renderer macros
\newcommand{\resumeItem}[1]{
  \item\small{{#1 \vspace{-2pt}}}
}

\newcommand{\resumeSubheading}[4]{
  \vspace{-2pt}\item
  \begin{tabular*}{\textwidth}[t]{l@{\extracolsep{\fill}}r}
    \textbf{#1} & \color{mutedslate}\small #2 \\
    \textit{\small#3} & \textit{\small\color{mutedslate} #4} \\
  \end{tabular*}\vspace{-6pt}
}

\newcommand{\resumeProjectHeading}[2]{
  \item
  \begin{tabular*}{\textwidth}{l@{\extracolsep{\fill}}r}
    \small#1 & \color{mutedslate}\small #2 \\
  \end{tabular*}\vspace{-6pt}
}

\newcommand{\resumeSubHeadingListStart}{\begin{itemize}[leftmargin=0.12in, label={}]}
\newcommand{\resumeSubHeadingListEnd}{\end{itemize}}
\newcommand{\resumeItemListStart}{\begin{itemize}[leftmargin=0.18in]}
\newcommand{\resumeItemListEnd}{\end{itemize}\vspace{-4pt}}

\begin{document}

%----------HEADER----------
\begin{flushleft}
  {\Huge \bfseries {{FULL_NAME}}} \\ \vspace{3pt}
  {\normalsize \color{accentteal} \textbf{{{HEADLINE}}}} \\ \vspace{4pt}
  \small \color{mutedslate} {{LINKS_BLOCK}}
\end{flushleft}
\vspace{-2pt}

{{SUMMARY_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{PROJECTS_BLOCK}}

{{SKILLS_BLOCK}}

{{EDUCATION_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

\end{document}
$awesome$,
  true
),
(
  'tpl_deedy_compact',
  NULL,
  'Deedy High-Density Tech',
  'Space-efficient, ATS-safe single-column adaptation of Deedy-Resume built for CS students, interns, and engineers with dense projects.',
  'engineering',
  $deedy$
\documentclass[letterpaper,10pt]{article}

\usepackage[T1]{fontenc}
\usepackage{lmodern}
\usepackage[empty]{fullpage}
\usepackage{titlesec}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{xcolor}
\usepackage{geometry}
\input{glyphtounicode}

\geometry{left=0.42in,top=0.38in,right=0.42in,bottom=0.38in}

\definecolor{deedygray}{RGB}{90, 90, 90}

\pagestyle{empty}
\urlstyle{same}
\raggedbottom
\raggedright
\setlength{\tabcolsep}{0in}

\pdfgentounicode=1

% Crisp uppercase tracked section headers
\titleformat{\section}{
  \vspace{-5pt}\sffamily\bfseries\uppercase\raggedright\normalsize
}{}{0em}{}[\color{deedygray}\titlerule \vspace{-6pt}]

% Required section renderer macros
\newcommand{\resumeItem}[1]{
  \item\footnotesize{{#1 \vspace{-2pt}}}
}

\newcommand{\resumeSubheading}[4]{
  \vspace{-2pt}\item
  \begin{tabular*}{\textwidth}[t]{l@{\extracolsep{\fill}}r}
    \textbf{\small#1} & \footnotesize\color{deedygray}#2 \\
    \textit{\footnotesize#3} & \textit{\footnotesize\color{deedygray} #4} \\
  \end{tabular*}\vspace{-7pt}
}

\newcommand{\resumeProjectHeading}[2]{
  \item
  \begin{tabular*}{\textwidth}{l@{\extracolsep{\fill}}r}
    \footnotesize#1 & \footnotesize\color{deedygray}#2 \\
  \end{tabular*}\vspace{-7pt}
}

\newcommand{\resumeSubHeadingListStart}{\begin{itemize}[leftmargin=0.08in, label={}]}
\newcommand{\resumeSubHeadingListEnd}{\end{itemize}}
\newcommand{\resumeItemListStart}{\begin{itemize}[leftmargin=0.16in]}
\newcommand{\resumeItemListEnd}{\end{itemize}\vspace{-5pt}}

\begin{document}

%----------HEADER----------
\begin{center}
  {\Huge \sffamily {{FULL_NAME}}} \\ \vspace{2pt}
  {\small \color{deedygray} {{HEADLINE}}} \\ \vspace{2pt}
  \footnotesize {{LINKS_BLOCK}}
\end{center}
\vspace{-4pt}

{{EDUCATION_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{PROJECTS_BLOCK}}

{{SKILLS_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

{{SUMMARY_BLOCK}}

\end{document}
$deedy$,
  true
),
(
  'tpl_executive_lead',
  NULL,
  'Executive & Leadership Brief',
  'Refined Palatino typography and balanced whitespace crafted for Engineering Managers, Staff+ Engineers, Directors, and VP candidates.',
  'executive',
  $exec$
\documentclass[letterpaper,10.5pt]{article}

\usepackage[T1]{fontenc}
\usepackage{mathpazo}
\usepackage[empty]{fullpage}
\usepackage{titlesec}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{xcolor}
\usepackage{geometry}
\input{glyphtounicode}

\geometry{left=0.65in,top=0.55in,right=0.65in,bottom=0.55in}

\definecolor{execcharcoal}{RGB}{30, 41, 59}
\definecolor{execgold}{RGB}{161, 98, 7}

\pagestyle{empty}
\urlstyle{same}
\raggedbottom
\raggedright
\setlength{\tabcolsep}{0in}

\pdfgentounicode=1

% Editorial executive section formatting
\titleformat{\section}{
  \vspace{-2pt}\color{execcharcoal}\bfseries\scshape\large\raggedright
}{}{0em}{}[\color{execgold}\titlerule \vspace{-4pt}]

% Required section renderer macros
\newcommand{\resumeItem}[1]{
  \item\small{{#1 \vspace{-1.5pt}}}
}

\newcommand{\resumeSubheading}[4]{
  \vspace{-1.5pt}\item
  \begin{tabular*}{\textwidth}[t]{l@{\extracolsep{\fill}}r}
    \textbf{#1} & #2 \\
    \textit{\small#3} & \textit{\small #4} \\
  \end{tabular*}\vspace{-5pt}
}

\newcommand{\resumeProjectHeading}[2]{
  \item
  \begin{tabular*}{\textwidth}{l@{\extracolsep{\fill}}r}
    \small#1 & #2 \\
  \end{tabular*}\vspace{-5pt}
}

\newcommand{\resumeSubHeadingListStart}{\begin{itemize}[leftmargin=0.14in, label={}]}
\newcommand{\resumeSubHeadingListEnd}{\end{itemize}}
\newcommand{\resumeItemListStart}{\begin{itemize}[leftmargin=0.18in]}
\newcommand{\resumeItemListEnd}{\end{itemize}\vspace{-3pt}}

\begin{document}

%----------HEADER----------
\begin{flushleft}
  {\Huge \bfseries \color{execcharcoal} {{FULL_NAME}}} \\ \vspace{3pt}
  {\normalsize \color{execgold} \textbf{{{HEADLINE}}}} \\ \vspace{3pt}
  \small {{LINKS_BLOCK}}
\end{flushleft}

{{SUMMARY_BLOCK}}

{{EXPERIENCE_BLOCK}}

{{SKILLS_BLOCK}}

{{EDUCATION_BLOCK}}

{{PROJECTS_BLOCK}}

{{CERTIFICATIONS_BLOCK}}

\end{document}
$exec$,
  true
)
ON CONFLICT (id) DO NOTHING;
