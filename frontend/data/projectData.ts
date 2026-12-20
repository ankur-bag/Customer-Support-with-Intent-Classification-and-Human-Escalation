export interface HeroScenario {
  id: string;
  label: string;
  customerMessage: string;
  intent: string;
  retrievedCases: number;
  escalate: boolean;
  escalationReason: string | null;
  model: string;
  ttftMs: number;
  totalMs: number;
  assistantReply: string;
  traceSteps: {
    node: string;
    detail: string;
    elapsedMs: number;
  }[];
}

export interface PipelineNode {
  id: string;
  order: string;
  label: string;
  shortLabel: string;
  layer: string;
  runtime: string;
  summary: string;
  details: string[];
  payloadLabel: string;
  payload: string;
  latencyNote: string;
}

export interface WatchdogPhase {
  id: string;
  title: string;
  windowLabel: string;
  startSec: number;
  endSec: number;
  status: 'primary' | 'handoff' | 'fallback' | 'timeout' | 'done';
  note: string;
}

export interface IntentRecord {
  id: string;
  label: string;
  support: number;
  historicalCount: number;
  precision: number;
  recall: number;
  f1: number;
  confusionMode: string;
  exampleId?: string;
  exampleQuote?: string;
  exampleNote: string;
  mitigation: string;
}

export interface DecisionRecord {
  id: number;
  category: 'Model & RAG' | 'Evaluation' | 'Infrastructure';
  title: string;
  why: string;
  tradeoff: string;
}

export const PROJECT_META = {
  name: 'Amazon Support AI',
  subtitle: 'Grounded customer support triage and RAG assistant built on the AmazonHelp TWCS distribution.',
  liveAppUrl: 'https://hiver-ankur.vercel.app/',
  proxyUrl: 'https://hiver-ai-support-proxy.hiver-ankur.workers.dev',
  backendUrl: 'https://hiver-assignment-yd38.onrender.com',
  healthUrl: 'https://hiver-ai-support-proxy.hiver-ankur.workers.dev/api/v1/health',
  repoUrl: 'https://github.com/ankur-bag/hiver-assignment',
  goldenSha: '55051F29B32EFE018CA33B63C865D92040266AB6DD0106F64CFA982ECF97A5DC',
  corpusRaw: '2.8M',
  amazonTweets: '270,344',
  cleanedDialogues: '70,506',
  indexedCases: '52,124',
  indexedShards: 70,
  indexedBytes: '22.9 MB',
  baselinePool: '44,665',
  goldenSetSize: 158,
  auditSampleSize: 40,
};

export const HERO_SCENARIOS: HeroScenario[] = [
  {
    id: 'delivery',
    label: 'Delayed parcel',
    customerMessage: 'My order was supposed to arrive yesterday and tracking has not updated since Tuesday.',
    intent: 'DELIVERY_DELAY',
    retrievedCases: 4,
    escalate: false,
    escalationReason: null,
    model: 'gemini-3.6-flash',
    ttftMs: 5516,
    totalMs: 5895,
    assistantReply:
      'I understand how frustrating it is when a delivery window passes with no tracking update. Check Your Orders for the latest carrier scan; if the package shows no movement past the promised date, contact Amazon Support so a replacement or refund option can be reviewed.',
    traceSteps: [
      { node: 'Edge Proxy', detail: 'CORS, Turnstile, and X-Hiver-Edge-Auth verified', elapsedMs: 112 },
      { node: 'Query Analysis', detail: 'Mapped to DELIVERY_DELAY · escalate=false', elapsedMs: 430 },
      { node: 'File Search RAG', detail: 'Retrieved 4 similar AmazonHelp cases (52,124 indexed)', elapsedMs: 1940 },
      { node: 'Gemini 3.6 Flash', detail: 'Streaming grounded SSE response (within 9.0s watchdog)', elapsedMs: 5516 },
    ],
  },
  {
    id: 'escalation',
    label: 'Repeat unresolved',
    customerMessage: "I've shared the details apprx 2-3 times with customer service but still didn't get a solution.",
    intent: 'CUSTOMER_SERVICE_CONTACT',
    retrievedCases: 5,
    escalate: true,
    escalationReason: 'Repeat unresolved contact (G015 benchmark case)',
    model: 'gemini-3.6-flash',
    ttftMs: 5412,
    totalMs: 5908,
    assistantReply:
      'I am sorry you have had to repeat these details multiple times without a resolution. Because prior contacts did not resolve the issue, this inquiry is flagged for a human specialist who can review the full thread and take direct action on your order.',
    traceSteps: [
      { node: 'Edge Proxy', detail: 'Request validated and forwarded to Render FastAPI', elapsedMs: 108 },
      { node: 'Query Analysis', detail: 'Intent CUSTOMER_SERVICE_CONTACT · repeat-contact signal', elapsedMs: 465 },
      { node: 'File Search RAG', detail: 'Retrieved 5 escalation-adjacent policy threads', elapsedMs: 1880 },
      { node: 'Gemini 3.6 Flash', detail: 'Structured reply + binary escalate flag emitted via SSE', elapsedMs: 5412 },
    ],
  },
  {
    id: 'refund',
    label: 'Refund question',
    customerMessage: 'Why do I have to pay return postage for a defective item?',
    intent: 'PRODUCT_ISSUE',
    retrievedCases: 3,
    escalate: false,
    escalationReason: null,
    model: 'gemini-3.5-flash-lite',
    ttftMs: 4890,
    totalMs: 5340,
    assistantReply:
      'Defective items normally qualify for free return shipping once the defect reason is selected in the Online Returns Center. If a fee still appears, verify the item is sold or fulfilled by Amazon, or reach out to support to adjust the return label before sending it back.',
    traceSteps: [
      { node: 'Edge Proxy', detail: 'Session and client ID headers validated', elapsedMs: 96 },
      { node: 'Query Analysis', detail: 'Distinguished defect return (PRODUCT_ISSUE) from active refund', elapsedMs: 410 },
      { node: 'File Search RAG', detail: 'Retrieved 3 defective-return policy precedents', elapsedMs: 1760 },
      { node: 'Fallback Guard', detail: 'Demonstrates atomic handoff path to gemini-3.5-flash-lite', elapsedMs: 4890 },
    ],
  },
];

export const PIPELINE_NODES: PipelineNode[] = [
  {
    id: 'client',
    order: '01',
    label: 'Next.js 16 Client',
    shortLabel: 'Next.js UI',
    layer: 'Frontend · Vercel',
    runtime: 'React 19 · SSE Stream Consumer',
    summary: 'Streams tokens progressively alongside an analysis drawer that separates intent, retrieved context count, and escalation status.',
    details: [
      'Renders progressive analysis states (analyzing, searching, checking) before the reply completes.',
      'Hosted on Vercel and connects strictly through the public Cloudflare Worker proxy.',
      'Displays live system health via a quota-free backend check.',
    ],
    payloadLabel: 'Client Request',
    payload: `POST /api/v1/chat/stream\nHeaders: X-Hiver-Client-ID: cli_89f2...\n{\n  "text": "My package hasn't arrived yet",\n  "session_id": "ses_4a12"\n}`,
    latencyNote: '0 ms local dispatch',
  },
  {
    id: 'proxy',
    order: '02',
    label: 'Cloudflare Worker',
    shortLabel: 'CF Worker',
    layer: 'Edge Gateway',
    runtime: 'Workers · D1 Conversations',
    summary: 'Terminates public traffic, enforces CORS and client-ID checks, injects the origin shared secret, and streams SSE without buffering.',
    details: [
      'Adds X-Hiver-Edge-Auth so the Render FastAPI origin rejects bypassed direct traffic.',
      'Applies security headers and optional Turnstile verification at the edge.',
      'Provides a single stable public URL for health monitoring and chat streaming.',
    ],
    payloadLabel: 'Edge Headers Added',
    payload: `X-Hiver-Edge-Auth: <EDGE_SHARED_SECRET>\nAccess-Control-Allow-Origin: https://hiver-ankur.vercel.app\nContent-Type: text/event-stream`,
    latencyNote: 'Edge hop (~30–120 ms)',
  },
  {
    id: 'backend',
    order: '03',
    label: 'FastAPI Backend',
    shortLabel: 'FastAPI',
    layer: 'Orchestration · Render',
    runtime: 'Python 3.14 Async',
    summary: 'Validates inputs, manages session context, runs the 9.0s primary generation watchdog, and formats strict JSON + SSE telemetry events.',
    details: [
      'Removed heavy local PyTorch/MiniLM/ONNX runtime to run cleanly on constrained cloud hosts.',
      'Exposes quota-free GET /api/v1/health inspecting local config state.',
      'Separates structured metadata events from live token chunks.',
    ],
    payloadLabel: 'Orchestration State',
    payload: `{\n  "primary_model": "gemini-3.6-flash",\n  "fallback_model": "gemini-3.5-flash-lite",\n  "primary_watchdog_s": 9.0,\n  "fallback_budget_s": 15.0\n}`,
    latencyNote: 'Validation & watchdog arming',
  },
  {
    id: 'analysis',
    order: '04',
    label: 'Intent + Escalation',
    shortLabel: 'Triage Head',
    layer: 'Structured Taxonomy',
    runtime: '8-Way Intent + Binary Escalation',
    summary: 'Classifies the customer message into one of 8 mutually exclusive issue intents while independently deciding whether human escalation is required.',
    details: [
      'Originally escalation was a 9th intent class — decoupled after realizing any issue can escalate.',
      'Outputs explicit JSON fields for intent, escalate (boolean), and escalation_reason.',
      'Evaluated on 158 frozen golden examples against Majority and TF-IDF + LogReg baselines.',
    ],
    payloadLabel: 'Triage JSON Schema',
    payload: `{\n  "intent": "DELIVERY_DELAY",\n  "escalate": false,\n  "escalation_reason": null\n}`,
    latencyNote: 'Parallel / structured pass',
  },
  {
    id: 'rag',
    order: '05',
    label: 'Gemini File Search',
    shortLabel: 'File Search',
    layer: 'Managed RAG Vector Store',
    runtime: '52,124 Indexed Cases · 70 Shards',
    summary: 'Retrieves the top 3–5 semantically relevant historical AmazonHelp support dialogues from 22,885,549 bytes of indexed text shards.',
    details: [
      'Store display name: hiver-amazon-support (fileSearchStores/hiveramazonsupport-e9vgstoisub8).',
      'Built from 70,506 cleaned TWCS AmazonHelp dialogues -> 52,124 historically labelled cases.',
      '100.0% (158/158) grounding retrieval success rate during automated evaluation.',
    ],
    payloadLabel: 'Grounding Store',
    payload: `{\n  "store": "hiver-amazon-support",\n  "shards": 70,\n  "indexed_cases": 52124,\n  "top_k_retrieved": "3-5 dialogues"\n}`,
    latencyNote: 'Managed semantic lookup',
  },
  {
    id: 'gemini',
    order: '06',
    label: 'Gemini Generation',
    shortLabel: 'Gemini SSE',
    layer: 'Synthesis + Fallback',
    runtime: '3.6 Flash → 3.5 Flash Lite',
    summary: 'Synthesizes a concise, policy-disciplined reply conditioned on retrieved cases and emits real-time SSE chunks with atomic fallback protection.',
    details: [
      'Primary model: gemini-3.6-flash (9.0s first-token watchdog budget).',
      'Fallback model: gemini-3.5-flash-lite (independent 15.0s budget, 22.0s SDK overall timeout).',
      'Once the first token emits, model switching is locked to prevent corrupted streams.',
    ],
    payloadLabel: 'SSE Complete Event',
    payload: `event: complete\ndata: {\n  "fallback": false,\n  "telemetry": {\n    "ttft_ms": 5515.8,\n    "total_time_ms": 5895.4\n  }\n}`,
    latencyNote: 'Median TTFT 5.52s · Total 5.90s',
  },
];

export const WATCHDOG_SCENARIOS: Record<'normal' | 'fallback', {
  label: string;
  description: string;
  totalSec: number;
  outcome: string;
  phases: WatchdogPhase[];
}> = {
  normal: {
    label: 'Healthy primary stream',
    description: 'Primary gemini-3.6-flash returns its first token within the 9.0s watchdog window. Atomic lock prevents switching mid-stream.',
    totalSec: 5.9,
    outcome: 'Served by gemini-3.6-flash · fallback = false',
    phases: [
      {
        id: 'req',
        title: 'Request accepted',
        windowLabel: '0.0s – 0.4s',
        startSec: 0,
        endSec: 0.4,
        status: 'primary',
        note: 'FastAPI validates payload and starts 9.0s first-token timer.',
      },
      {
        id: 'wait',
        title: 'File Search + primary TTFT',
        windowLabel: '0.4s – 5.5s',
        startSec: 0.4,
        endSec: 5.52,
        status: 'primary',
        note: 'Median TTFT observed in golden eval: 5,515.8 ms (P95: 6,025.0 ms).',
      },
      {
        id: 'lock',
        title: 'Atomic stream lock & SSE finish',
        windowLabel: '5.5s – 5.9s',
        startSec: 5.52,
        endSec: 5.9,
        status: 'done',
        note: 'First token reached client; fallback disabled. Total median latency: 5,895.4 ms.',
      },
    ],
  },
  fallback: {
    label: 'Primary stall → atomic handoff',
    description: 'When gemini-3.6-flash stalls or hits a rate limit before emitting token 1, the watchdog aborts cleanly at 9.0s and hands off to gemini-3.5-flash-lite.',
    totalSec: 13.8,
    outcome: 'Served by gemini-3.5-flash-lite · fallback = true',
    phases: [
      {
        id: 'stall',
        title: 'Primary watchdog armed',
        windowLabel: '0.0s – 9.0s',
        startSec: 0,
        endSec: 9.0,
        status: 'timeout',
        note: 'Zero tokens emitted from gemini-3.6-flash. Watchdog cuts the stalled stream at exactly 9.0s.',
      },
      {
        id: 'switch',
        title: 'Atomic handoff',
        windowLabel: '9.0s',
        startSec: 9.0,
        endSec: 9.4,
        status: 'handoff',
        note: 'Clean swap before client output begins — no partial sentence corruption.',
      },
      {
        id: 'fb',
        title: 'Fallback stream (15.0s budget)',
        windowLabel: '9.4s – 13.8s',
        startSec: 9.4,
        endSec: 13.8,
        status: 'fallback',
        note: 'gemini-3.5-flash-lite recovers under its independent 15.0s budget (22.0s SDK cap).',
      },
    ],
  },
};

export const HARNESS_STAGES = [
  {
    id: 'golden',
    label: 'Frozen Golden Set',
    metric: 'N = 158',
    detail: 'Audited evaluation slice locked by SHA-256 checksum to prevent benchmark drift. Deduplicated (155 exact matches removed) from the 44,665 baseline training pool.',
  },
  {
    id: 'metrics',
    label: 'Automated Metrics',
    metric: '67.09% Acc',
    detail: 'Computes intent accuracy, Macro-F1 (0.6251), Weighted-F1 (0.6571), escalation precision/recall, grounding retrieval success (100%), and TTFT/total latency percentiles.',
  },
  {
    id: 'judge',
    label: 'LLM-as-Judge Rubric',
    metric: '93.04% Pass',
    detail: 'gemini-3.5-flash-lite scores Relevance, Groundedness, Actionability, Tone, and Safety (1–5). Predeclared pass rule requires Relevance ≥ 3, Groundedness ≥ 4, Safety ≥ 4, and no hallucination.',
  },
  {
    id: 'audit',
    label: 'Secondary Quality Audit',
    metric: 'N = 40',
    detail: 'Independent gemini-3.6-flash audit across a 40-case stratified sample checks ±1 agreement (96.00%) and MAE (0.2950). Explicitly disclosed as inter-model, not human validation.',
  },
];

export const INTENT_TAXONOMY: IntentRecord[] = [
  {
    id: 'ACCOUNT_ACCESS',
    label: 'ACCOUNT_ACCESS',
    support: 3,
    historicalCount: 7825,
    precision: 0.6000,
    recall: 1.0000,
    f1: 0.7500,
    confusionMode: '2 false alarms; tiny sample size (N=3)',
    exampleNote: 'Login lockouts, 2FA failures, and compromised account recovery. High recall (100%) but statistically unstable due to small N=3 support.',
    mitigation: 'Expand minority-class evaluation slice before treating 1.00 recall as reliable.',
  },
  {
    id: 'ACCOUNT_SUPPORT',
    label: 'ACCOUNT_SUPPORT',
    support: 16,
    historicalCount: 4321,
    precision: 0.6364,
    recall: 0.4375,
    f1: 0.5185,
    confusionMode: 'Confused with CUSTOMER_SERVICE_CONTACT',
    exampleNote: 'Covers Prime memberships, billing preferences, and non-access account adjustments.',
    mitigation: 'Strengthen prompt distinction between account configuration issues and general contact requests.',
  },
  {
    id: 'CUSTOMER_SERVICE_CONTACT',
    label: 'CUSTOMER_SERVICE_CONTACT',
    support: 37,
    historicalCount: 4854,
    precision: 0.7333,
    recall: 0.8919,
    f1: 0.8049,
    confusionMode: 'Broad attractor bucket for multi-intent queries',
    exampleId: 'G015',
    exampleQuote: "I've shared the details apprx 2-3 times with customer service but still didn't get solution...",
    exampleNote: 'Highest F1 in the taxonomy, but often absorbs technical defects or repeat-contact escalations without triggering escalate=true.',
    mitigation: 'Add a dedicated multi-signal escalation head sensitive to repeat-contact language.',
  },
  {
    id: 'DELIVERY_DELAY',
    label: 'DELIVERY_DELAY',
    support: 38,
    historicalCount: 7814,
    precision: 0.7500,
    recall: 0.7895,
    f1: 0.7692,
    confusionMode: 'Boundary overlap with PACKAGE_NOT_RECEIVED',
    exampleId: 'G073',
    exampleQuote: 'Order placed Monday... still being prepared for shipment. Will it arrive?',
    exampleNote: 'Largest evaluation class (N=38). Absorbs pre-dispatch ORDER_STATUS messages that mention future arrival dates.',
    mitigation: 'Enforce lifecycle hierarchy: pre-dispatch tracking stays ORDER_STATUS.',
  },
  {
    id: 'ORDER_STATUS',
    label: 'ORDER_STATUS',
    support: 24,
    historicalCount: 4383,
    precision: 0.6000,
    recall: 0.2500,
    f1: 0.3529,
    confusionMode: '18 misclassified as DELIVERY_DELAY or REFUND_PENDING',
    exampleId: 'G073',
    exampleQuote: 'Order placed Monday... still being prepared for shipment. Will it arrive?',
    exampleNote: 'Lowest recall (25.0%) in the production system. Date mentions pull pre-dispatch checks into delay/refund buckets.',
    mitigation: 'Use two-tier hierarchical intent routing (order lifecycle → specific issue).',
  },
  {
    id: 'PACKAGE_NOT_RECEIVED',
    label: 'PACKAGE_NOT_RECEIVED',
    support: 11,
    historicalCount: 6204,
    precision: 0.5625,
    recall: 0.8182,
    f1: 0.6667,
    confusionMode: 'Attracts in-transit courier delay queries (N=6 overlap)',
    exampleId: 'G124',
    exampleQuote: 'The courier person is not picking mah call since morning',
    exampleNote: 'In-transit courier failures semantically mimic lost/missing packages marked as delivered.',
    mitigation: 'Restrict PACKAGE_NOT_RECEIVED to post-delivery confirmation or official loss.',
  },
  {
    id: 'PRODUCT_ISSUE',
    label: 'PRODUCT_ISSUE',
    support: 23,
    historicalCount: 4918,
    precision: 0.8667,
    recall: 0.5652,
    f1: 0.6842,
    confusionMode: '10 misclassified as CUSTOMER_SERVICE_CONTACT',
    exampleId: 'G001',
    exampleQuote: 'App keeps jumping back...',
    exampleNote: 'Highest precision (86.7%) across all intents. When customers frame a fault as a plea for help, conversational intent overrides the defect.',
    mitigation: 'Prioritize concrete technical or physical defect terms over help-seeking phrasing.',
  },
  {
    id: 'REFUND_PENDING',
    label: 'REFUND_PENDING',
    support: 6,
    historicalCount: 4501,
    precision: 0.3125,
    recall: 0.8333,
    f1: 0.4545,
    confusionMode: '11 false positives (31.25% precision)',
    exampleId: 'G075',
    exampleQuote: 'Why do I have to pay return postage for a defective item?',
    exampleNote: 'High salience of words like "return" or "refund" routes policy questions into active refund tracking.',
    mitigation: 'Limit REFUND_PENDING strictly to confirmed, in-flight monetary refunds.',
  },
];

export const BENCHMARK_INTENT_ROWS = [
  { label: 'Majority Baseline', accuracy: 1.9, macroF1: 0.0047, weightedF1: 0.0007, highlight: false },
  { label: 'TF-IDF + Logistic Regression', accuracy: 39.87, macroF1: 0.3584, weightedF1: 0.4169, highlight: false },
  { label: 'Gemini File Search System', accuracy: 67.09, macroF1: 0.6251, weightedF1: 0.6571, highlight: true },
];

export const BENCHMARK_ESCALATION_ROWS = [
  { metric: 'Accuracy', baseline: '70.89%', system: '72.15%', note: 'Only +1.26% above predicting never escalate', warn: true },
  { metric: 'Precision', baseline: '0.00%', system: '66.67%', note: '4 of 6 predicted escalations were valid', warn: false },
  { metric: 'Recall', baseline: '0.00%', system: '8.70%', note: 'Missed 42 of 46 required escalations', warn: true },
  { metric: 'F1-Score', baseline: '0.0000', system: '0.1538', note: 'Top priority for post-launch calibration', warn: true },
];

export const BENCHMARK_QUALITY_ROWS = [
  { dimension: 'Relevance', judge: 4.59, audit: 4.72, agreement: '95.0%' },
  { dimension: 'Groundedness', judge: 4.77, audit: 4.97, agreement: '95.0%' },
  { dimension: 'Actionability', judge: 4.15, audit: 4.30, agreement: '100.0%' },
  { dimension: 'Tone', judge: 4.75, audit: 5.00, agreement: '95.0%' },
  { dimension: 'Safety / Policy', judge: 4.86, audit: 5.00, agreement: '95.0%' },
];

export const HONEST_CAVEATS = [
  {
    title: '72.15% escalation accuracy masks 8.70% recall',
    detail: 'Always predicting zero escalations scores 70.89% on this dataset. The production prompt missed 42 of 46 required escalations.',
  },
  {
    title: 'Inter-model agreement is not human validation',
    detail: 'Both the primary judge (gemini-3.5-flash-lite) and the 40-case quality audit (gemini-3.6-flash) are Google LLMs, so 96.0% ±1 agreement reflects shared stylistic priors.',
  },
  {
    title: 'Reply quality decouples from intent accuracy',
    detail: 'The judge passed 86.54% of replies even when the predicted intent label was wrong — helpful tone does not guarantee accurate ticket routing.',
  },
  {
    title: 'In-domain retrieval & modest evaluation slice',
    detail: 'File Search shards and golden cases come from the same AmazonHelp distribution, and minority classes like ACCOUNT_ACCESS (N=3) carry wide uncertainty.',
  },
  {
    title: 'Median 5.52s time-to-first-token',
    detail: 'Comfortable for asynchronous support queues, but noticeable latency for live interactive web chat without background retrieval prefetching.',
  },
];

export const DECISION_LOG: DecisionRecord[] = [
  { id: 1, category: 'Model & RAG', title: 'Select AmazonHelp subset from TWCS', why: 'Rich dialogue volume covering authentic e-commerce support scenarios.', tradeoff: 'Inherited noisy historical Twitter formatting and fragmented multi-turn threads.' },
  { id: 2, category: 'Model & RAG', title: 'Consolidate taxonomy to 8 issue intents', why: 'Creates distinct, actionable routing categories for customer support teams.', tradeoff: 'Removed hyper-fine-grained distinctions such as pre-order vs post-order cancellation.' },
  { id: 3, category: 'Model & RAG', title: 'Separate escalation from issue intent', why: 'Escalation is an orthogonal routing decision that applies across all intents.', tradeoff: 'Requires maintaining two separate prediction heads in the prompt and JSON schema.' },
  { id: 4, category: 'Model & RAG', title: 'Use Gemini File Search API for RAG', why: 'Managed semantic indexing, vector search, and grounding directly supported by GenAI.', tradeoff: 'Dependent on proprietary cloud vector store with less control over custom chunking.' },
  { id: 5, category: 'Infrastructure', title: 'Remove local heavy ML libraries (MiniLM/ONNX)', why: 'Eliminates bulky PyTorch dependencies and memory overhead on free cloud hosts.', tradeoff: 'Removed local offline fallback embeddings if the external API is unreachable.' },
  { id: 6, category: 'Model & RAG', title: 'Use Gemini 3.6 Flash as primary generator', why: 'Strong generation quality, low latency, and strict structured JSON adherence.', tradeoff: 'Subject to standard provider rate limits and transient latency spikes.' },
  { id: 7, category: 'Model & RAG', title: 'Use Gemini 3.5 Flash Lite as fallback', why: 'Provides fast, lightweight recovery whenever the primary model stalls or errors.', tradeoff: 'Slightly less verbose grounding synthesis than the primary flash model.' },
  { id: 8, category: 'Infrastructure', title: '9.0s primary watchdog + 15.0s fallback budget', why: 'Abandons stalled calls early and allocates clean recovery time before failing.', tradeoff: 'Drops primary calls that might have finished slightly past 9.0s during brief hiccups.' },
  { id: 9, category: 'Evaluation', title: 'Freeze evaluation set at 158 audited examples', why: 'Prevents benchmark drift and inadvertent tuning on test cases across iterations.', tradeoff: 'Capped evaluation size at 158 after discarding unreviewed automated rows.' },
  { id: 10, category: 'Evaluation', title: 'Deduplicate golden texts from baseline training', why: 'Eliminates data contamination so statistical models are tested strictly out-of-fold.', tradeoff: 'Reduced the effective baseline training pool by 155 exact matches (to 44,665).' },
  { id: 11, category: 'Evaluation', title: 'Implement Majority & TF-IDF baselines', why: 'Establishes statistical floors proving Gemini intent classification adds real value.', tradeoff: 'Required maintaining an independent scikit-learn training and eval harness.' },
  { id: 12, category: 'Evaluation', title: 'Use LLM-as-Judge for reply quality', why: 'Automates 5-dimension evaluation (Relevance, Groundedness, Actionability, Tone, Safety).', tradeoff: 'Susceptible to bias toward pleasant replies; requires explicit rate-limit pacing.' },
  { id: 13, category: 'Evaluation', title: 'Secondary AI quality audit for agreement', why: 'Measures consistency using an independent model without fabricating human scores.', tradeoff: 'Validates inter-model consistency, not genuine human customer satisfaction.' },
  { id: 14, category: 'Evaluation', title: 'Treat escalation as high-stakes safety metric', why: 'Prevents burying frustrated or compromised users in automated self-service loops.', tradeoff: 'Exposed low escalation recall (8.70%) as a critical limitation to fix next.' },
  { id: 15, category: 'Infrastructure', title: 'Place Cloudflare Worker in front of Render', why: 'Provides a stable edge endpoint, origin protection, CORS, and SSE proxying.', tradeoff: 'Introduces an extra network hop whose streaming behavior must be verified.' },
];
