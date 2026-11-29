/**
 * ATS Text Normalization, Keyword Alias Mapping & Boundary-Aware Matching
 * Complies with tasks BE-5.01 and BE-5.02 with enterprise ATS ontology enhancements.
 */

/**
 * Normalizes text for ATS analysis:
 * - Unicode NFKC normalization
 * - Unifies smart quotes, dashes, non-breaking spaces
 * - Collapses repeated whitespace
 */
export function normalizeText(text: string): string {
  if (!text) return ''

  return text
    .normalize('NFKC')
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, '-')
    .replace(/[\u00A0\u2007\u202F]/g, ' ')
    .replace(/\r\n|\r|\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Strips punctuation around tokens while preserving special tech chars (+, #, ., /, -)
 */
export function cleanKeywordString(keyword: string): string {
  if (!keyword) return ''
  return keyword
    .trim()
    .toLowerCase()
    .replace(/^[^\w+#./-]+|[^\w+#./-]+$/g, '')
}

/**
 * Comprehensive Enterprise ATS Keyword Synonym & Taxonomy Ontology.
 * Maps canonical tech skills, cloud ecosystems, frameworks, methodologies,
 * and tools to industry-standard abbreviations, aliases, and variations.
 */
export const KEYWORD_SYNONYMS: Record<string, string[]> = {
  // Programming Languages
  javascript: ['js', 'ecmascript', 'es6', 'es2015', 'esnext', 'vanilla js'],
  typescript: ['ts'],
  python: ['py', 'python3', 'python 3'],
  golang: ['go', 'go-lang', 'go lang'],
  'c++': ['cpp', 'c plus plus'],
  'c#': ['csharp', 'c-sharp', 'c sharp'],
  '.net': ['dotnet', 'dot net', '.net core', 'asp.net', 'asp.net core', 'dotnet core'],
  java: ['java 17', 'java 11', 'java 8', 'java 21', 'jdk', 'jvm', 'core java'],
  rust: ['rustlang', 'rust-lang'],
  ruby: ['ruby on rails', 'rails'],
  php: ['php8', 'php7', 'modern php'],
  sql: ['relational database', 'rdbms', 'structured query language', 'ansi sql'],
  nosql: ['non-relational database', 'document database', 'key-value store'],
  swift: ['swiftui', 'swift 5'],
  kotlin: ['kotlin multiplatform', 'kmp', 'android kotlin'],
  scala: ['scala3'],
  shell: ['bash', 'sh', 'zsh', 'powershell', 'shell scripting', 'bash scripting'],
  r: ['r programming', 'r language', 'r-lang'],

  // Frontend & UI
  react: ['reactjs', 'react.js', 'react native', 'react-dom'],
  vue: ['vuejs', 'vue.js', 'vue 3', 'vue2', 'vuex', 'pinia'],
  angular: ['angularjs', 'angular.js', 'angular 2+', 'angular 14+'],
  nextjs: ['next.js', 'next js', 'next 14', 'next 13'],
  nuxtjs: ['nuxt.js', 'nuxt js', 'nuxt 3'],
  svelte: ['sveltekit', 'svelte.js'],
  redux: ['redux toolkit', 'rtk'],
  tailwind: ['tailwindcss', 'tailwind css'],
  html: ['html5'],
  css: ['css3'],
  sass: ['scss', 'syntactically awesome stylesheets'],
  webpack: ['bundler', 'module bundler', 'vite', 'turbopack', 'rollup', 'esbuild'],
  ui: ['user interface', 'frontend', 'front-end', 'front end', 'web interface'],
  ux: ['user experience', 'interaction design', 'product design'],

  // Backend Frameworks & Runtimes
  nodejs: ['node.js', 'node', 'node js'],
  express: ['expressjs', 'express.js', 'express js'],
  nestjs: ['nest.js', 'nest js'],
  fastapi: ['fast-api', 'fast api'],
  django: ['django rest framework', 'drf'],
  flask: ['flask web framework'],
  springboot: ['spring boot', 'spring framework', 'spring', 'spring cloud'],
  graphql: ['gql', 'apollo graphql', 'relay'],
  rest: ['restful', 'rest api', 'rest apis', 'restful api', 'restful apis', 'restful web services'],
  grpc: ['protocol buffers', 'protobuf'],

  // Databases & Caching
  postgresql: ['postgres', 'pgsql', 'psql'],
  mongodb: ['mongo', 'mongoose'],
  redis: ['redis cache', 'in-memory cache', 'key-value store'],
  elasticsearch: ['elastic search', 'elastic', 'opensearch'],
  dynamodb: ['dynamo db', 'aws dynamodb'],
  cassandra: ['apache cassandra'],
  mysql: ['mariadb'],
  snowflake: ['snowflake data warehouse', 'snowflake db'],
  bigquery: ['google bigquery', 'bq'],
  sqlite: ['embedded database'],

  // Cloud Providers & Infrastructure
  aws: ['amazon web services', 'aws cloud'],
  gcp: ['google cloud platform', 'google cloud'],
  azure: ['microsoft azure', 'azure cloud'],
  docker: ['containerization', 'containers', 'docker container', 'docker compose'],
  kubernetes: ['k8s', 'kube', 'helm', 'k8s cluster'],
  terraform: ['tf', 'hashicorp terraform', 'iac', 'infrastructure as code'],
  cicd: [
    'ci/cd',
    'continuous integration',
    'continuous deployment',
    'ci cd',
    'continuous delivery',
    'github actions',
    'gitlab ci',
    'jenkins',
  ],
  github: ['git', 'gitlab', 'version control', 'vcs', 'bitbucket'],
  kafka: ['apache kafka', 'kafka streams'],
  rabbitmq: ['rabbit mq', 'message broker', 'message queue'],
  linux: ['unix', 'ubuntu', 'centos', 'debian', 'rhel', 'red hat'],

  // Architecture, System Design & Methodologies
  microservices: ['microservice', 'micro service', 'micro services', 'distributed architecture'],
  serverless: ['aws lambda', 'cloud functions', 'serverless computing'],
  agile: ['scrum', 'kanban', 'sprint planning', 'agile methodology', 'scrum master'],
  testing: [
    'unit testing',
    'integration testing',
    'e2e testing',
    'tdd',
    'test driven development',
    'bdd',
    'test automation',
  ],
  jest: ['vitest', 'unit test runner', 'mocha', 'chai'],
  cypress: ['playwright', 'selenium', 'e2e testing tool'],
  'distributed systems': [
    'distributed computing',
    'high availability',
    'fault tolerance',
    'load balancing',
  ],
  'system design': [
    'system architecture',
    'software architecture',
    'scalability',
    'scalable architecture',
  ],
  security: [
    'application security',
    'appsec',
    'infosec',
    'cybersecurity',
    'owasp',
    'oauth',
    'jwt',
    'sso',
  ],

  // AI, Machine Learning & Data Science
  'machine learning': ['ml', 'machine learning models'],
  'artificial intelligence': ['ai', 'generative ai', 'genai'],
  'deep learning': ['dl', 'neural networks', 'deep neural networks'],
  nlp: ['natural language processing', 'text analytics'],
  llm: ['large language model', 'large language models', 'llms', 'foundation models'],
  pytorch: ['torch'],
  tensorflow: ['tf', 'keras'],
  rag: ['retrieval augmented generation', 'retrieval-augmented generation', 'vector search'],
  data: ['data pipeline', 'etl', 'data engineering', 'data analytics', 'data warehouse'],
  pandas: ['numpy', 'scipy', 'scikit-learn', 'sklearn'],
}

// Build inverted alias dictionary for fast O(1) canonical resolution
const ALIAS_TO_CANONICAL = new Map<string, string>()

for (const [canonical, aliases] of Object.entries(KEYWORD_SYNONYMS)) {
  const normCanonical = cleanKeywordString(canonical)
  ALIAS_TO_CANONICAL.set(normCanonical, normCanonical)
  for (const alias of aliases) {
    ALIAS_TO_CANONICAL.set(cleanKeywordString(alias), normCanonical)
  }
}

/**
 * Resolves any keyword or alias to its canonical representation.
 */
export function canonicalizeKeyword(term: string): string {
  const cleaned = cleanKeywordString(term)
  if (!cleaned) return ''
  return ALIAS_TO_CANONICAL.get(cleaned) || cleaned
}

/**
 * Common English morphological variations for technical skills and roles.
 */
function getMorphologicalVariants(term: string): string[] {
  const t = cleanKeywordString(term)
  if (t.length < 4) return []

  const variants = new Set<string>()

  // Hyphenation / spacing variations: e.g. microservices <-> micro-services <-> micro services
  if (t.includes('-')) {
    variants.add(t.replace(/-/g, ' '))
    variants.add(t.replace(/-/g, ''))
  } else if (t.includes(' ')) {
    variants.add(t.replace(/\s+/g, '-'))
    variants.add(t.replace(/\s+/g, ''))
  } else {
    // Check known compound words
    if (t.startsWith('micro') && t.length > 5) {
      variants.add(`micro-${t.slice(5)}`)
      variants.add(`micro ${t.slice(5)}`)
    }
    if (t.startsWith('multi') && t.length > 5) {
      variants.add(`multi-${t.slice(5)}`)
      variants.add(`multi ${t.slice(5)}`)
    }
    if (t.startsWith('full') && t.length > 4) {
      variants.add(`full-${t.slice(4)}`)
      variants.add(`full ${t.slice(4)}`)
    }
  }

  // Common verb/noun inflections (e.g., optimize/optimizing/optimized/optimization)
  if (t.endsWith('tion')) {
    const root = t.slice(0, -4)
    variants.add(`${root}e`)
    variants.add(`${root}ed`)
    variants.add(`${root}ing`)
  } else if (t.endsWith('ing')) {
    const root = t.slice(0, -3)
    variants.add(root)
    variants.add(`${root}ed`)
    variants.add(`${root}e`)
  } else if (t.endsWith('ed')) {
    const root = t.slice(0, -2)
    variants.add(root)
    variants.add(`${root}ing`)
  }

  // Simple plural / singular
  if (t.endsWith('s') && !t.endsWith('ss') && !t.endsWith('is')) {
    variants.add(t.slice(0, -1))
  } else if (!t.endsWith('s')) {
    variants.add(`${t}s`)
  }

  return Array.from(variants).filter((v) => v.length > 0)
}

/**
 * Retrieves all recognized synonyms, aliases, and morphological variations for a term.
 */
export function getSynonymVariants(term: string): string[] {
  const cleaned = cleanKeywordString(term)
  const canonical = canonicalizeKeyword(term)
  const variants = new Set<string>()

  variants.add(cleaned)
  variants.add(canonical)

  const directSynonyms = KEYWORD_SYNONYMS[canonical]
  if (directSynonyms) {
    for (const syn of directSynonyms) {
      variants.add(cleanKeywordString(syn))
    }
  }

  // Also search if canonical is an alias in the map
  for (const [canonKey, aliases] of Object.entries(KEYWORD_SYNONYMS)) {
    if (canonKey === canonical || aliases.map(cleanKeywordString).includes(canonical)) {
      variants.add(canonKey)
      aliases.forEach((a) => variants.add(cleanKeywordString(a)))
    }
  }

  // Add morphological & compound variations
  for (const v of Array.from(variants)) {
    const morphs = getMorphologicalVariants(v)
    morphs.forEach((m) => variants.add(m))
  }

  return Array.from(variants).filter((v) => v.length > 0)
}

/**
 * Escapes regex special characters except those commonly in tech names (+, #, ., /, -).
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Constructs a boundary-aware RegExp pattern for a given term.
 * Handles symbol-terminating terms like C++, C#, .NET, CI/CD, Node.js without false positives.
 */
export function buildBoundaryRegex(term: string): RegExp {
  const escaped = escapeRegex(term)

  // Use boundary checks that treat identifier characters (letters, numbers, underscores, +, #)
  // as words, and whitespace/punctuation/brackets/string ends as boundaries.
  // Lookbehind for non-identifier character or start of string
  // Lookahead for non-identifier character or end of string
  const prefix = '(?<=^|[^a-zA-Z0-9+#_])'
  const suffix = '(?=$|[^a-zA-Z0-9+#_])'

  return new RegExp(`${prefix}${escaped}${suffix}`, 'gi')
}

export interface TermMatchResult {
  matched: boolean
  count: number
  matchedAs?: string
  variantsChecked: string[]
  isStuffed?: boolean
}

/**
 * Boundary-aware term matching algorithm against text (BE-5.02).
 * Checks the base term, its synonym aliases, and compound/stem variants.
 * Also flags keyword stuffing if the frequency exceeds normal density.
 */
export function matchTermInText(
  text: string,
  term: string,
  customSynonyms?: string[]
): TermMatchResult {
  if (!text || !term) {
    return {
      matched: false,
      count: 0,
      variantsChecked: term ? [term] : [],
      isStuffed: false,
    }
  }

  const normalizedText = normalizeText(text)
  const variants =
    customSynonyms && customSynonyms.length > 0
      ? Array.from(new Set([cleanKeywordString(term), ...customSynonyms.map(cleanKeywordString)]))
      : getSynonymVariants(term)

  let totalCount = 0
  let matchedAs: string | undefined

  for (const variant of variants) {
    if (!variant) continue
    const regex = buildBoundaryRegex(variant)
    const matches = normalizedText.match(regex)
    if (matches && matches.length > 0) {
      totalCount += matches.length
      if (!matchedAs) {
        matchedAs = variant
      }
    }
  }

  // Keyword stuffing check: in real ATS, repeating a single keyword 6+ times is flagged as abnormal density/stuffing
  const isStuffed = totalCount >= 6

  return {
    matched: totalCount > 0,
    count: totalCount,
    matchedAs,
    variantsChecked: variants,
    isStuffed,
  }
}
