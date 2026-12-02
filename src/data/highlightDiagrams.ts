import type { FlowSpec } from '@/types'

// One diagram per highlight, attached via `diagram` on its item in highlights.ts.
// Grid: columns 0–2, rows top to bottom; see FlowDiagram for routing rules.
// Edges are numbered in array order, which is also the walkthrough order; `say` is that step's caption.

// ── Features built ─────────────────────────────────────────────
export const seatBasedPricingMigrationFlow: FlowSpec = {
  nodes: [
    { id: 'old', label: 'Tiered plans', col: 0, row: 0 },
    { id: 'seat', label: 'Per-seat pricing', col: 1.5, row: 0, tone: 'primary' },
    { id: 'stripe', label: 'Stripe billing\nLambda', col: 0, row: 1, icon: 'cloud' },
    { id: 'api', label: 'Core API', col: 1, row: 1, icon: 'code' },
    { id: 'ui', label: 'Billing UI', col: 2, row: 1, icon: 'layers' },
    { id: 'repair', label: 'Repair scripts', col: 1, row: 2, tone: 'purple', icon: 'code' },
    { id: 'live', label: 'Live subscriptions\nreconciled', col: 1, row: 3, tone: 'green' },
  ],
  edges: [
    { from: 'old', to: 'seat', label: 'migrate', tone: 'primary', say: 'Move both products from tiered plans to per-seat pricing', why: 'One pricing model change, three places that have to agree on it.' },
    { from: 'seat', to: 'stripe', say: 'The Stripe billing Lambda learns the per-seat prices' },
    { from: 'seat', to: 'api', say: 'The core API enforces seat counts and plan rules' },
    { from: 'seat', to: 'ui', say: 'The billing UI shows seats, with a preview before any plan change applies' },
    { from: 'api', to: 'repair', tone: 'purple', say: 'Repair scripts walk existing customers after the cutover', why: 'Safe to re-run, so a partial failure can simply be run again.' },
    { from: 'repair', to: 'live', tone: 'green', say: 'Live Stripe subscriptions and renewal schedules end up reconciled' },
  ],
  caption: 'One pricing change rolled through three surfaces, then reconciled against live Stripe data.',
}

export const customerSatisfactionCsatAnalyticsFlow: FlowSpec = {
  nodes: [
    { id: 'resolved', label: 'Conversation\nresolved', col: 0, row: 0, icon: 'check' },
    { id: 'link', label: 'Encrypted\nsurvey link', col: 1, row: 0, tone: 'purple', icon: 'lock' },
    { id: 'rating', label: 'Customer rating', col: 2, row: 0, tone: 'primary', icon: 'user' },
    { id: 'pg', label: 'PostgreSQL\naggregation', col: 2, row: 1, icon: 'db' },
    { id: 'dash', label: 'Dashboard\n12+ queries', col: 1, row: 1, tone: 'primary', icon: 'layers' },
    { id: 'trend', label: 'Score trends', col: 0, row: 2, tone: 'green' },
    { id: 'board', label: 'Agent\nleaderboards', col: 1, row: 2, tone: 'green' },
    { id: 'time', label: 'Response &\nresolution time', col: 2, row: 2, tone: 'green', icon: 'clock' },
  ],
  edges: [
    { from: 'resolved', to: 'link', say: 'A resolved conversation sends the customer a survey link' },
    { from: 'link', to: 'rating', say: 'The link is encrypted, so the rating lands on the right conversation' },
    { from: 'rating', to: 'pg', say: 'The rating is stored and aggregated inside PostgreSQL' },
    { from: 'pg', to: 'dash', tone: 'primary', say: 'The dashboard runs 12+ analytics queries over it', why: 'Aggregation stays in the database and is checked with smoke tests on seeded data.' },
    { from: 'dash', to: 'trend', say: 'Score trends, compared with the previous period' },
    { from: 'dash', to: 'board', say: 'Agent and group leaderboards' },
    { from: 'dash', to: 'time', say: 'First-response and resolution times' },
  ],
}

export const ragKnowledgeCaptureFlow: FlowSpec = {
  nodes: [
    { id: 'conv', label: 'Resolved\nconversations', col: 0, row: 0, icon: 'mail' },
    { id: 'extract', label: 'Gemini extract\nLangChain + Zod', col: 1, row: 0, tone: 'primary' },
    { id: 'know', label: 'PII-free\nknowledge', col: 2, row: 0, icon: 'lock' },
    { id: 'embed', label: 'pgvector\nembeddings', col: 2, row: 1, tone: 'purple', icon: 'db' },
    { id: 'check', label: 'Contradiction\ncheck', col: 1, row: 1, tone: 'gold' },
    { id: 'bot', label: 'Chatbot answers', col: 0, row: 1, tone: 'green' },
    { id: 'human', label: 'Human review', col: 1, row: 2, tone: 'red', icon: 'user' },
  ],
  edges: [
    { from: 'conv', to: 'extract', say: 'Resolved conversations from 3+ helpdesk modules feed the extractor' },
    { from: 'extract', to: 'know', tone: 'primary', say: 'Gemini structured output, via LangChain and Zod, pulls out PII-free knowledge' },
    { from: 'know', to: 'embed', say: 'Each piece of knowledge becomes a pgvector embedding, so it can be retrieved' },
    { from: 'embed', to: 'check', say: 'An LLM checks new knowledge against what the bot already knows' },
    { from: 'check', to: 'bot', label: 'clean', tone: 'green', say: 'No conflict: the chatbot can answer from it' },
    { from: 'check', to: 'human', label: 'conflict', tone: 'red', say: 'A conflict is held for human review before any customer sees it' },
  ],
}

export const websiteSourcesForAiAnswersFlow: FlowSpec = {
  nodes: [
    { id: 'site', label: 'Customer website', col: 0, row: 0, icon: 'cloud' },
    { id: 'crawl', label: 'Crawl &\ndiscover pages', col: 1, row: 0, tone: 'primary' },
    { id: 'pages', label: 'Page list', col: 2, row: 0, icon: 'layers' },
    { id: 'pick', label: 'Include / exclude\n(optimistic)', col: 2, row: 1, tone: 'purple' },
    { id: 'ai', label: 'AI answer\nsources', col: 1, row: 1, tone: 'green' },
    { id: 'refresh', label: 'Refresh on\ndemand', col: 0, row: 1, tone: 'gold', icon: 'clock' },
  ],
  edges: [
    { from: 'site', to: 'crawl', say: 'The customer connects their website as a content source' },
    { from: 'crawl', to: 'pages', say: 'The crawler discovers pages and lists them' },
    { from: 'pages', to: 'pick', say: 'Per page, the customer includes or excludes it; the UI updates instantly' },
    { from: 'pick', to: 'ai', tone: 'green', say: 'Included pages become sources for AI answers' },
    { from: 'refresh', to: 'crawl', label: 'reindex limit', tone: 'gold', dashed: true, say: 'Refresh on demand re-crawls, within a reindex limit', why: 'Attempt tracking keeps crawling cost bounded.' },
  ],
}

export const aiAssistedEngineeringHarnessFlow: FlowSpec = {
  nodes: [
    { id: 'task', label: 'Task', col: 0, row: 0 },
    { id: 'plan', label: 'Planner', col: 1, row: 0, tone: 'primary' },
    { id: 'dev', label: 'Developer', col: 2, row: 0, tone: 'primary', icon: 'code' },
    { id: 'qa', label: 'QA agent', col: 2, row: 1, tone: 'primary', icon: 'check' },
    { id: 'review', label: 'Adversarial\nreviewer', col: 1, row: 1, tone: 'gold', icon: 'warn' },
    { id: 'pr', label: 'PR merged\n4+ a day', col: 0, row: 1, tone: 'green' },
    { id: 'pain', label: 'Recurring pain', col: 0, row: 2, tone: 'red' },
    { id: 'auto', label: 'Skill · hook ·\nMCP · CLI', col: 1.5, row: 2, tone: 'purple' },
  ],
  edges: [
    { from: 'task', to: 'plan', say: 'A task starts with the planner agent' },
    { from: 'plan', to: 'dev', say: 'The plan goes to the developer agent' },
    { from: 'dev', to: 'qa', say: 'The QA agent smoke-tests what was built' },
    { from: 'qa', to: 'review', say: 'An adversarial reviewer then tries to break it' },
    { from: 'review', to: 'pr', tone: 'green', say: 'What survives merges: 4+ PRs a day' },
    { from: 'pain', to: 'auto', label: 'becomes', tone: 'purple', say: 'Any recurring pain becomes an automation', why: 'A skill, hook, MCP server or CLI, so the pipeline above keeps getting better.' },
  ],
  groups: [{ label: 'Agent pipeline', cols: [1, 2], rows: [0, 1], tone: 'primary' }],
}

export const customDomainReworkFlow: FlowSpec = {
  nodes: [
    { id: 'host', label: 'Customer host', col: 0, row: 0, icon: 'cloud' },
    { id: 'slot', label: 'Domain slot\ncheck', col: 1, row: 0, tone: 'gold' },
    { id: 'amplify', label: 'Amplify\nassociation', col: 2, row: 0, tone: 'primary', icon: 'cloud' },
    { id: 'verify', label: 'Verify (queue)', col: 1, row: 1, tone: 'primary', icon: 'layers' },
    { id: 'ok', label: 'Verified', col: 0, row: 1, tone: 'green' },
    { id: 'retry', label: 'Backoff\n1m, then 15m', col: 2, row: 1, tone: 'gold', icon: 'clock' },
    { id: 'live', label: 'Live status\n(subscription)', col: 0, row: 2, tone: 'purple', icon: 'bolt' },
    { id: 'stop', label: 'Stop at 48h', col: 2, row: 2, tone: 'red' },
  ],
  edges: [
    { from: 'host', to: 'slot', say: 'Each customer host needs a purchased domain slot' },
    { from: 'slot', to: 'amplify', say: 'A free slot gets its own AWS Amplify domain association' },
    { from: 'amplify', to: 'verify', say: 'Verification runs as a background queue chain' },
    { from: 'verify', to: 'ok', label: 'ok', tone: 'green', say: 'Verified: the domain is ready' },
    { from: 'verify', to: 'retry', label: 'pending', tone: 'gold', say: 'Still pending: back off and try again' },
    { from: 'retry', to: 'verify', tone: 'gold', dashed: true, back: true, say: 'Re-check after 1 minute, then in 15-minute steps' },
    { from: 'ok', to: 'live', tone: 'purple', say: 'Status is pushed to the UI live over a GraphQL subscription' },
    { from: 'retry', to: 'stop', tone: 'red', say: 'Give up after 48 hours' },
  ],
}

export const helpdeskImportMadeReliableFlow: FlowSpec = {
  nodes: [
    { id: 'src', label: 'Zendesk /\nHelp Scout', col: 0, row: 0, icon: 'cloud' },
    { id: 'queue', label: 'Per-org queue', col: 1, row: 0, tone: 'primary', icon: 'layers' },
    { id: 'rows', label: 'Import rows', col: 2, row: 0, icon: 'db' },
    { id: 'landed', label: 'Landed on the\nright records', col: 2, row: 1, tone: 'green' },
    { id: 'retry', label: 'Capped retries', col: 1, row: 1, tone: 'gold', icon: 'clock' },
    { id: 'report', label: 'Per-row loss\nreport', col: 0, row: 1, tone: 'purple' },
    { id: 'stale', label: 'Stale imports\ncleaned up', col: 1, row: 2, tone: 'red' },
  ],
  edges: [
    { from: 'src', to: 'queue', say: 'An import from Zendesk or Help Scout joins its organization\'s queue' },
    { from: 'queue', to: 'rows', say: 'One import per organization at a time, row by row' },
    { from: 'rows', to: 'landed', tone: 'green', say: 'Good rows land on the right records, with no cross-brand leaks' },
    { from: 'rows', to: 'retry', label: 'error', tone: 'gold', say: 'A failing row is retried, but only a capped number of times' },
    { from: 'retry', to: 'report', label: 'still fails', tone: 'purple', say: 'If it still fails, it goes into a per-row loss report' },
    { from: 'retry', to: 'stale', label: 'stuck', tone: 'red', dashed: true, say: 'An import that stops moving is cleaned up as stale' },
  ],
  caption: 'Covered by 15 test suites.',
}

export const googleAndMicrosoftContactImportFlow: FlowSpec = {
  nodes: [
    { id: 'onboard', label: 'Sales\nonboarding', col: 0, row: 0, icon: 'user' },
    { id: 'step', label: 'Contacts step', col: 1, row: 0, tone: 'primary' },
    { id: 'connect', label: 'Connect Google\nor Microsoft', col: 2, row: 0, tone: 'purple', icon: 'lock' },
    { id: 'pull', label: 'Pull contacts', col: 2, row: 1, icon: 'mail' },
    { id: 'ws', label: 'Workspace with\nreal customers', col: 1, row: 1, tone: 'green' },
  ],
  edges: [
    { from: 'onboard', to: 'step', say: 'Sales onboarding gets a new contacts step' },
    { from: 'step', to: 'connect', say: 'The user connects a Google or Microsoft account' },
    { from: 'connect', to: 'pull', label: 'OAuth', tone: 'purple', say: 'OAuth grants read access to their contacts' },
    { from: 'pull', to: 'ws', tone: 'green', say: 'The new workspace starts with their real customer list' },
  ],
}

export const localizationPlatformWithAiTranslationFlow: FlowSpec = {
  nodes: [
    { id: 'app', label: 'Application', col: 0, row: 0, icon: 'layers' },
    { id: 'env', label: 'Environments', col: 1, row: 0, icon: 'cloud' },
    { id: 'lang', label: 'Languages\n& keys', col: 2, row: 0, icon: 'code' },
    { id: 'bedrock', label: 'Bulk translate\nAWS Bedrock', col: 2, row: 1, tone: 'purple' },
    { id: 'check', label: 'Placeholder\nvalidation', col: 1, row: 1, tone: 'gold' },
    { id: 'deploy', label: 'One-click\nbundle deploy', col: 0, row: 1, tone: 'green', icon: 'cloud' },
    { id: 'reject', label: 'Broken {var}\nrejected', col: 1, row: 2, tone: 'red' },
  ],
  edges: [
    { from: 'app', to: 'env', say: 'An application has environments' },
    { from: 'env', to: 'lang', say: 'Each environment holds languages and translation keys' },
    { from: 'lang', to: 'bedrock', tone: 'purple', say: 'Missing translations are generated in bulk on AWS Bedrock' },
    { from: 'bedrock', to: 'check', say: 'Every generated string is checked for intact placeholders' },
    { from: 'check', to: 'deploy', label: 'valid', tone: 'green', say: 'Valid strings go out in a one-click deploy to a downloadable bundle' },
    { from: 'check', to: 'reject', label: 'invalid', tone: 'red', say: 'A string that breaks {var} interpolation is rejected' },
  ],
}

export const branchesAndSchedulesFlow: FlowSpec = {
  nodes: [
    { id: 'org', label: 'Organization', col: 1, row: 0, icon: 'layers' },
    { id: 'backfill', label: 'Backfill for\nexisting orgs', col: 2, row: 0, tone: 'gold', icon: 'code' },
    { id: 'branch', label: 'Branch', col: 1, row: 1, tone: 'primary' },
    { id: 'hours', label: 'Business hours', col: 0, row: 2, icon: 'clock' },
    { id: 'sched', label: 'Schedules', col: 1, row: 2, icon: 'clock' },
    { id: 'mgr', label: 'Branch manager\nrole', col: 2, row: 2, tone: 'purple', icon: 'user' },
  ],
  edges: [
    { from: 'org', to: 'branch', tone: 'primary', say: 'Branches become a new layer under the organization' },
    { from: 'backfill', to: 'branch', tone: 'gold', dashed: true, say: 'A backfill gives every existing organization a branch too' },
    { from: 'branch', to: 'hours', say: 'Business hours are set per branch' },
    { from: 'branch', to: 'sched', say: 'So are schedules' },
    { from: 'branch', to: 'mgr', say: 'A branch manager role is wired through the app' },
  ],
}

export const trialAndFreePlanLimitsFlow: FlowSpec = {
  nodes: [
    { id: 'art', label: 'Articles · FAQs', col: 0, row: 0 },
    { id: 'cat', label: 'Categories ·\nsections', col: 1, row: 0 },
    { id: 'fb', label: 'Feedback', col: 2, row: 0 },
    { id: 'check', label: 'One shared\nlimit check', col: 1, row: 1, tone: 'primary', icon: 'lock' },
    { id: 'ok', label: 'Under limit:\nsave', col: 0, row: 2, tone: 'green' },
    { id: 'no', label: 'Monthly limit\nreached', col: 2, row: 2, tone: 'red' },
  ],
  edges: [
    { from: 'art', to: 'check', say: 'Articles and FAQs go through the shared check' },
    { from: 'cat', to: 'check', say: 'So do categories and sections' },
    { from: 'fb', to: 'check', say: 'And feedback', why: 'One validation path instead of checks scattered per module.' },
    { from: 'check', to: 'ok', tone: 'green', say: 'Under the monthly limit: the write is saved' },
    { from: 'check', to: 'no', tone: 'red', say: 'Over it: the write is refused on trial and free plans' },
  ],
}

export const reliableOrganizationResetFlow: FlowSpec = {
  nodes: [
    { id: 'req', label: 'Reset request', col: 0, row: 0 },
    { id: 'clear', label: 'Clear data', col: 1, row: 0, tone: 'primary', icon: 'db' },
    { id: 'seed', label: 'Re-seed', col: 1, row: 1, tone: 'primary', icon: 'db' },
    { id: 'commit', label: 'Commit', col: 1, row: 2, tone: 'green' },
    { id: 'rollback', label: 'Roll back', col: 2, row: 0, tone: 'red' },
    { id: 'status', label: 'Status recorded\nas failed', col: 2, row: 1, tone: 'gold' },
  ],
  edges: [
    { from: 'req', to: 'clear', say: 'A reset request starts one transaction and clears the data' },
    { from: 'clear', to: 'seed', say: 'Inside the same transaction, the organization is re-seeded' },
    { from: 'seed', to: 'commit', tone: 'green', say: 'Everything commits together, or nothing does' },
    { from: 'clear', to: 'rollback', label: 'error', tone: 'red', say: 'Any error rolls the whole transaction back' },
    { from: 'rollback', to: 'status', label: 'outside tx', tone: 'gold', say: 'The failed status is written outside the rolled-back transaction', why: 'So the failure is still recorded, even though everything inside was undone.' },
  ],
  groups: [{ label: 'One transaction', cols: [1, 1], rows: [0, 1], tone: 'primary' }],
}

export const emailEventAttributionFlow: FlowSpec = {
  nodes: [
    { id: 'ev', label: 'Bounce · open ·\ncomplaint', col: 0, row: 0, icon: 'mail' },
    { id: 'lambda', label: 'Email Lambda', col: 1, row: 0, tone: 'primary', icon: 'cloud' },
    { id: 'match', label: 'Match recipient', col: 2, row: 0, tone: 'gold' },
    { id: 'contact', label: 'Right contact', col: 2, row: 1, tone: 'green', icon: 'user' },
    { id: 'engage', label: 'Engagement', col: 1, row: 2 },
    { id: 'supp', label: 'Suppression', col: 2, row: 2, tone: 'red', icon: 'lock' },
  ],
  edges: [
    { from: 'ev', to: 'lambda', say: 'Bounce, complaint, open and delivery events arrive at the email Lambda' },
    { from: 'lambda', to: 'match', say: 'The Lambda works out which recipient each event is about' },
    { from: 'match', to: 'contact', tone: 'green', say: 'The event is attributed to the right contact' },
    { from: 'contact', to: 'engage', say: 'Opens and deliveries count as that contact\'s engagement' },
    { from: 'contact', to: 'supp', tone: 'red', say: 'Bounces and complaints suppress that contact, and no one else' },
  ],
}

// ── Decisions taken ────────────────────────────────────────────
export const rawSqlAndJsonAggregationForHeavyReadsFlow: FlowSpec = {
  nodes: [
    { id: 'orm', label: 'Chained ORM\nincludes', col: 0, row: 0, icon: 'code' },
    { id: 'loop', label: 'Loop in Node', col: 0, row: 1 },
    { id: 'trips', label: 'Many round\ntrips', col: 0, row: 2, tone: 'red' },
    { id: 'sql', label: 'Parameterized\nraw SQL', col: 2, row: 0, tone: 'primary', icon: 'db' },
    { id: 'agg', label: 'json_agg +\njson_build_object', col: 2, row: 1, tone: 'purple', icon: 'db' },
    { id: 'one', label: 'One round trip', col: 2, row: 2, tone: 'green' },
  ],
  edges: [
    { from: 'orm', to: 'loop', say: 'Avoid: chained ORM includes, then looping over results in Node' },
    { from: 'loop', to: 'trips', tone: 'red', say: 'That means many round trips to the database' },
    { from: 'sql', to: 'agg', tone: 'purple', say: 'Prefer: one parameterized raw SQL query that nests its own results' },
    { from: 'agg', to: 'one', tone: 'green', say: 'json_agg and json_build_object return everything in one round trip', why: 'It costs readability, so it lives in well-named helpers, only where the load justifies it.' },
  ],
  groups: [
    { label: 'Avoid', cols: [0, 0], rows: [0, 2] },
    { label: 'Prefer', cols: [2, 2], rows: [0, 2], tone: 'primary' },
  ],
  caption: 'Kept inside well-named helpers, only where the load justifies it.',
}

export const investingInTheHarnessFlow: FlowSpec = {
  nodes: [
    { id: 'pain', label: 'Pain hit twice', col: 0, row: 0, tone: 'gold' },
    { id: 'auto', label: 'Automate it', col: 1, row: 0, tone: 'purple', icon: 'code' },
    { id: 'next', label: 'Next task starts\nwith context', col: 2, row: 0, tone: 'green' },
    { id: 'hypo', label: 'Hypothetical\npain', col: 0, row: 1 },
    { id: 'skip', label: 'Skip', col: 1, row: 1 },
  ],
  edges: [
    { from: 'pain', to: 'auto', tone: 'purple', say: 'A pain point I have hit more than once gets automated' },
    { from: 'auto', to: 'next', tone: 'green', say: 'The next task starts with the context and checks already in place' },
    { from: 'next', to: 'auto', label: 'compounds', tone: 'green', dashed: true, back: true, say: 'And every later task builds on that', why: 'It costs feature time today, then pays back on each task after.' },
    { from: 'hypo', to: 'skip', say: 'Hypothetical pain gets skipped' },
  ],
}

export const idempotencyEverywhereFlow: FlowSpec = {
  nodes: [
    { id: 'run', label: 'Runs again', col: 0, row: 0, icon: 'clock' },
    { id: 'done', label: 'Already done?', col: 1, row: 0, tone: 'gold' },
    { id: 'skip', label: 'Skip finished\nwork', col: 2, row: 0, tone: 'green' },
    { id: 'work', label: 'Do the work', col: 1, row: 1, tone: 'primary' },
    { id: 'newer', label: 'Newer check\nqueued?', col: 0, row: 1, tone: 'gold' },
    { id: 'stand', label: 'Stand down', col: 0, row: 2 },
    { id: 'stale', label: 'Stale job:\nfailed for good', col: 2, row: 1, tone: 'red' },
  ],
  edges: [
    { from: 'run', to: 'done', say: 'A script, import or job runs a second time' },
    { from: 'done', to: 'skip', label: 'yes', tone: 'green', say: 'Already done: skip the finished work' },
    { from: 'done', to: 'work', label: 'no', tone: 'primary', say: 'Not done: do the work' },
    { from: 'newer', to: 'stand', label: 'yes', say: 'A newer check is queued: this chain stands down' },
  ],
}

export const optimisticUiFlow: FlowSpec = {
  nodes: [
    { id: 'edit', label: 'User edit', col: 0, row: 0, icon: 'user' },
    { id: 'ui', label: 'UI updates now', col: 1, row: 0, tone: 'green' },
    { id: 'server', label: 'Server write', col: 2, row: 0, tone: 'primary', icon: 'db' },
    { id: 'roll', label: 'Roll back to\nprevious state', col: 1, row: 1, tone: 'red' },
    { id: 'kept', label: 'Kept', col: 2, row: 1, tone: 'green' },
    { id: 'slow', label: 'Slow / uncertain\noperation', col: 0, row: 2, tone: 'gold', icon: 'clock' },
    { id: 'stream', label: 'Stream real\nstatus', col: 1.5, row: 2, tone: 'purple', icon: 'bolt' },
  ],
  edges: [
    { from: 'edit', to: 'ui', tone: 'green', say: 'The UI updates immediately and keeps the previous state' },
    { from: 'ui', to: 'server', say: 'The write goes to the server in the background' },
    { from: 'server', to: 'kept', label: 'accepted', tone: 'green', say: 'Almost always it is accepted, and the update simply stays' },
    { from: 'server', to: 'roll', label: 'rejected', tone: 'red', say: 'If rejected, the UI rolls back to the saved state' },
    { from: 'slow', to: 'stream', label: 'subscription', tone: 'purple', say: 'Slow or uncertain work does not pretend: it streams real status instead' },
  ],
}

export const containedVisibleFailuresFlow: FlowSpec = {
  nodes: [
    { id: 'job', label: 'Job / page', col: 1, row: 0, tone: 'primary' },
    { id: 'a', label: 'Row 1', col: 0, row: 1, tone: 'green' },
    { id: 'b', label: 'Row 2 fails', col: 1, row: 1, tone: 'red' },
    { id: 'c', label: 'Row 3', col: 2, row: 1, tone: 'green' },
    { id: 'log', label: 'Logged &\nreported', col: 1, row: 2, tone: 'gold' },
  ],
  edges: [
    { from: 'job', to: 'a', tone: 'green', say: 'A job or page works through its units' },
    { from: 'job', to: 'b', tone: 'red', say: 'One of them fails' },
    { from: 'job', to: 'c', tone: 'green', say: 'The rest carry on regardless' },
    { from: 'b', to: 'log', tone: 'gold', say: 'The failure is logged and reported, never silently swallowed' },
  ],
  caption: 'The failure stays in its smallest unit; everything else carries on.',
}

export const singlePassLoopsFlow: FlowSpec = {
  nodes: [
    { id: 'f', label: 'filter()', col: 0, row: 0 },
    { id: 'm', label: 'map()', col: 0, row: 1 },
    { id: 'r', label: 'reduce()', col: 0, row: 2, tone: 'red' },
    { id: 'for', label: 'for loop', col: 2, row: 0, tone: 'primary', icon: 'code' },
    { id: 'exit', label: 'Early exit', col: 2, row: 1, tone: 'gold' },
    { id: 'res', label: 'Result', col: 2, row: 2, tone: 'green' },
  ],
  edges: [
    { from: 'f', to: 'm', label: 'temp array', say: 'filter walks the data and allocates a throwaway array' },
    { from: 'm', to: 'r', label: 'temp array', say: 'map walks it again and allocates another' },
    { from: 'for', to: 'exit', tone: 'gold', say: 'A plain for loop handles every condition in one pass' },
    { from: 'exit', to: 'res', tone: 'green', say: 'It can stop early, and nothing temporary is allocated', why: 'Simple transforms still get map.' },
  ],
  groups: [
    { label: '3 passes', cols: [0, 0], rows: [0, 2] },
    { label: '1 pass', cols: [2, 2], rows: [0, 2], tone: 'primary' },
  ],
  caption: 'Simple transforms still get map.',
}

export const partialSuccessOverAllOrNothingFlow: FlowSpec = {
  nodes: [
    { id: 'imp', label: 'Large import', col: 1, row: 0, tone: 'primary', icon: 'db' },
    { id: 'ok', label: 'Rows that fit', col: 0, row: 1, tone: 'green' },
    { id: 'cap', label: 'Past seat cap', col: 2, row: 1, tone: 'gold' },
    { id: 'done', label: 'Import finishes', col: 0, row: 2, tone: 'green' },
    { id: 'report', label: 'Grouped report\nof what was lost', col: 2, row: 2, tone: 'purple' },
  ],
  edges: [
    { from: 'imp', to: 'ok', tone: 'green', say: 'Most rows fit and are imported' },
    { from: 'imp', to: 'cap', tone: 'gold', say: 'Some sit past the seat cap' },
    { from: 'ok', to: 'done', tone: 'green', say: 'The import still finishes' },
    { from: 'cap', to: 'report', label: 'skip + reason', tone: 'purple', say: 'Rows that cannot land are skipped, each with a reason', why: 'One agent over the cap should not fail the whole import.' },
  ],
}

export const grandfatheringExistingUnitsFlow: FlowSpec = {
  nodes: [
    { id: 'switch', label: 'Move to\nper-seat', col: 1, row: 0, tone: 'primary' },
    { id: 'old', label: 'Existing units', col: 0, row: 1 },
    { id: 'new', label: 'New units', col: 2, row: 1 },
    { id: 'free', label: 'Kept at\nno extra cost', col: 0, row: 2, tone: 'green' },
    { id: 'bill', label: 'New seat price', col: 2, row: 2, tone: 'gold' },
  ],
  edges: [
    { from: 'switch', to: 'old', say: 'Pricing moves to per-seat, and customers already hold units' },
    { from: 'switch', to: 'new', say: 'Units added from now on are new' },
    { from: 'old', to: 'free', tone: 'green', say: 'Existing units are kept at no extra cost' },
    { from: 'new', to: 'bill', tone: 'gold', say: 'Only new units bill at the new seat price', why: 'Some short-term revenue traded for trust.' },
  ],
  caption: 'Nobody pays more for something included yesterday.',
}

export const downgradesAtRenewalPreviewFirstFlow: FlowSpec = {
  nodes: [
    { id: 'change', label: 'Plan change', col: 1, row: 0, tone: 'primary' },
    { id: 'up', label: 'Upgrade', col: 0, row: 1 },
    { id: 'now', label: 'Applies now', col: 0, row: 2, tone: 'green' },
    { id: 'down', label: 'Downgrade /\nremoval', col: 2, row: 1 },
    { id: 'preview', label: 'Preview what\nis removed', col: 2, row: 2, tone: 'gold' },
    { id: 'renew', label: 'Applies at\nrenewal', col: 1, row: 2, tone: 'purple', icon: 'clock' },
  ],
  edges: [
    { from: 'change', to: 'up', say: 'A customer changes their plan up…' },
    { from: 'change', to: 'down', say: '…or down, or removes something' },
    { from: 'up', to: 'now', tone: 'green', say: 'Upgrades apply immediately' },
    { from: 'down', to: 'preview', tone: 'gold', say: 'Downgrades show exactly what will be removed first' },
    { from: 'preview', to: 'renew', label: 'confirm', tone: 'purple', say: 'Once confirmed, the change waits for the next renewal', why: 'More billing state to manage, but no features vanish mid-cycle.' },
  ],
}

export const externalSideEffectsAfterCommitFlow: FlowSpec = {
  nodes: [
    { id: 'update', label: 'DB update', col: 1, row: 0, tone: 'primary', icon: 'db' },
    { id: 'commit', label: 'Commit', col: 1, row: 1, tone: 'green' },
    { id: 'delete', label: 'Delete Amplify\ndomain', col: 1, row: 2, tone: 'purple', icon: 'cloud' },
    { id: 'rollback', label: 'Rolled back', col: 2, row: 1, tone: 'red' },
    { id: 'orphan', label: 'Orphan, cleaned\nup later', col: 2, row: 2, tone: 'gold' },
  ],
  edges: [
    { from: 'update', to: 'commit', tone: 'green', say: 'The database transaction commits first' },
    { from: 'commit', to: 'delete', label: 'only now', tone: 'purple', say: 'Only after the commit is the cloud domain deleted' },
    { from: 'update', to: 'rollback', label: 'error', tone: 'red', say: 'If the update fails, it rolls back, and the cloud call never runs' },
    { from: 'rollback', to: 'orphan', tone: 'gold', say: 'Worst case is an orphan to clean up later', why: 'Never a live domain taken down by an update that did not happen.' },
  ],
  groups: [{ label: 'Transaction', cols: [1, 1], rows: [0, 1], tone: 'primary' }],
  caption: 'A live domain can never be taken down by a rolled-back update.',
}

export const serializeWorkOnSharedResourcesFlow: FlowSpec = {
  nodes: [
    { id: 'pa', label: 'Delete A', col: 0, row: 0 },
    { id: 'pb', label: 'Delete B', col: 1, row: 0 },
    { id: 'clash', label: 'Overwrote\neach other', col: 0.5, row: 1, tone: 'red' },
    { id: 'sa', label: 'Delete A', col: 2, row: 0, tone: 'primary' },
    { id: 'sb', label: 'Delete B', col: 2, row: 1, tone: 'primary' },
    { id: 'ok', label: 'Parent intact', col: 2, row: 2, tone: 'green' },
  ],
  edges: [
    { from: 'pa', to: 'clash', tone: 'red', say: 'In parallel, two deletes under one parent both read the same state' },
    { from: 'pb', to: 'clash', tone: 'red', say: 'Each writes its own result back, overwriting the other' },
    { from: 'sa', to: 'sb', label: 'then', tone: 'primary', say: 'Serialized, the second delete starts only after the first finishes' },
    { from: 'sb', to: 'ok', tone: 'green', say: 'The parent association stays intact', why: 'Parallel by default; sequential when operations share a parent.' },
  ],
  groups: [
    { label: 'Parallel', cols: [0, 1], rows: [0, 1], tone: 'red' },
    { label: 'One at a time', cols: [2, 2], rows: [0, 2], tone: 'primary' },
  ],
  caption: 'Parallel by default; sequential when operations share a parent.',
}

export const oneStrongMainModelOverManySubagentsFlow: FlowSpec = {
  nodes: [
    { id: 'feature', label: 'Feature work', col: 0, row: 0, tone: 'green' },
    { id: 'main', label: 'Main session\nfull context', col: 1, row: 0, tone: 'primary', icon: 'sparkle' },
    { id: 'search', label: 'Wide read-only\nsearch', col: 2, row: 0 },
    { id: 'subs', label: 'Subagents\nstart cold', col: 2, row: 1 },
    { id: 'meter', label: 'Token meter\nmeasures cost', col: 0, row: 1, tone: 'purple', icon: 'clock' },
  ],
  edges: [
    { from: 'main', to: 'feature', tone: 'green', say: 'Feature work stays in one strong main session with full context' },
    { from: 'main', to: 'search', say: 'For a wide read-only search, it hands off to subagents' },
    { from: 'search', to: 'subs', say: 'Subagents start cold and re-read what is already known' },
    { from: 'subs', to: 'main', label: 'lossy summary', tone: 'gold', dashed: true, say: 'They hand back a lossy summary', why: 'Costs more tokens for a weaker result, which is why it is only for searches.' },
    { from: 'meter', to: 'main', tone: 'purple', dashed: true, say: 'A token-metering mod I built measures what each approach really costs' },
  ],
}

export const suppressionBlocksSendingNotDataFlow: FlowSpec = {
  nodes: [
    { id: 'contact', label: 'Suppressed\ncontact', col: 1, row: 0, tone: 'gold', icon: 'user' },
    { id: 'data', label: 'Tickets &\nreplies imported', col: 0, row: 1, tone: 'green', icon: 'db' },
    { id: 'mail', label: 'Outbound email\nblocked', col: 2, row: 1, tone: 'red', icon: 'mail' },
  ],
  edges: [
    { from: 'contact', to: 'data', label: 'still', tone: 'green', say: 'A suppressed contact still exists, so imports bring in their tickets and replies' },
    { from: 'contact', to: 'mail', label: 'never', tone: 'red', say: 'But outbound mail to them is blocked', why: 'Suppression means do not email, not does not exist.' },
  ],
}

export const secureByDefaultFlow: FlowSpec = {
  nodes: [
    { id: 'tokens', label: 'Short-lived\ntokens', col: 0, row: 0, tone: 'primary', icon: 'clock' },
    { id: 'creds', label: 'Hidden provider\ncredentials', col: 2, row: 0, tone: 'purple', icon: 'lock' },
    { id: 'core', label: 'Small blast\nradius', col: 1, row: 1, tone: 'green' },
    { id: 'sql', label: 'Parameterized\nqueries', col: 0, row: 2, tone: 'primary', icon: 'db' },
    { id: 'hosts', label: 'Own-domain hosts\nstaff only', col: 2, row: 2, tone: 'purple', icon: 'lock' },
  ],
  edges: [
    { from: 'tokens', to: 'core', tone: 'green', say: 'Short-lived access tokens limit how long a leak is useful' },
    { from: 'creds', to: 'core', tone: 'green', say: 'Provider credentials are hidden from non-service callers' },
    { from: 'sql', to: 'core', tone: 'green', say: 'Parameterized queries close off injection' },
    { from: 'hosts', to: 'core', tone: 'green', say: 'Hosts under our own domains are reserved for platform staff', why: 'A little friction in exchange for a much smaller blast radius.' },
  ],
}
