/** Single source of truth for copy + SEO. Edit this file; rebuild updates the site, sitemap, and meta. */

export const site = {
  name: 'Deepanshu Choudhary',
  givenName: 'Deepanshu',
  familyName: 'Choudhary',
  domain: 'h4636oh.com',
  url: 'https://h4636oh.com',
  description:
    'Deepanshu Choudhary is CS student at IIIT Pune building systems, Flutter apps, FastAPI backends, and open-source tools.',
  keywords: [
    'Deepanshu Choudhary',
    'h4636oh',
    'IIIT Pune',
    'software engineer',
    'Flutter',
    'FastAPI',
    'Futures First',
    'quant',
    'portfolio',
  ],
  ogImage: '/og.png',
  locale: 'en_IN',
  lang: 'en',
  email: 'the.pan.shu.4636@gmail.com',
  github: 'https://github.com/h4636oh',
  jobTitle: 'Software Engineer',
  location: 'India',
  resumePath: '/resume.pdf',
  resumeFile: 'Deepanshu_Choudhary_Resume.pdf',
  themeColor: { light: '#FCEDDA', dark: '#262223' },
}

export const home = {
  tag: "Hey, welcome to my desk. I'm",
  line: 'I build thingsss....',
  sub: "Right now I'm a Quant & Algo intern at Futures First, building a real-time market alerting engine, and finishing my CS degree at IIIT Pune. Take a look around.",
  ctaPrimary: "See what I've built",
  ctaSecondary: 'Say hello',
}

/** Shown on the boot screen (picked at random). Edit freely. */
export const bootLines = [
  'Deepanshu is still renaming variables...',
  'Waiting for him to stop tweaking the padding.',
  'Loading his unfinished side projects. All 47 of them.',
  'Convincing the CSS to behave. Wish us luck.',
  'He is almost done deploying. Classic.',
  'Fetching confidence from a CDN. Timeout likely.',
  'Compiling excuses about the last hackathon demo.',
  'Please hold while Deepanshu ships one more refactor.',
  'Warming up the ego. This may take a second.',
  'His Wi-Fi is fine. His priorities are not.',
  'Buffering the portfolio he swore was production-ready.',
  'Negotiating with React. Deepanshu is losing.',
]

export const about =
  "I'm a B.Tech Computer Science student at IIIT Pune (2023-2027) with a strong foundation in systems and full-stack development. My academic journey is complemented by practical experience in building scalable backends, cross-platform mobile apps, and optimizing AI models."

export const hero = site.description

export const email = site.email
export const github = site.github
export const spotifyProfile = 'https://open.spotify.com/user/312woejjtlbmn255hengtmmoalna'

export const socials = [
  { id: 'github', label: 'GitHub', note: 'Code and repositories', url: github },
  { id: 'linkedin', label: 'LinkedIn', note: 'Work history', url: 'https://www.linkedin.com/in/h4636oh' },
  { id: 'leetcode', label: 'LeetCode', note: 'Problem solving', url: 'https://leetcode.com/u/h4636oh' },
  { id: 'mastodon', label: 'Mastodon', note: 'Posts on Fosstodon', url: 'https://fosstodon.org/@h4636oh' },
  { id: 'instagram', label: 'Instagram', note: 'the.pan.shu', url: 'https://instagram.com/the.pan.shu' },
  { id: 'spotify', label: 'Spotify', note: 'What I listen to', url: spotifyProfile },
]

export const skills = [
  {
    id: 'languages',
    label: 'Languages',
    mark: 'copper',
    items: [
      { name: 'Python', icon: 'python' },
      { name: 'Kotlin', icon: 'kotlin' },
      { name: 'Dart', icon: 'dart' },
      { name: 'JavaScript', icon: 'javascript' },
      { name: 'Bash', icon: 'gnubash' },
      { name: 'C/C++', icon: 'cplusplus' },
      { name: 'Java', icon: 'openjdk' },
    ],
  },
  {
    id: 'frameworks',
    label: 'Frameworks & tools',
    mark: 'copper',
    items: [
      { name: 'Flutter', icon: 'flutter' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Next.js', icon: 'nextdotjs' },
      { name: 'React', icon: 'react' },
      { name: 'Vite', icon: 'vite' },
      { name: 'PySide6', icon: 'qt' },
      { name: 'Qt Designer', icon: 'qt' },
      { name: 'Figma', icon: 'figma' },
    ],
  },
  {
    id: 'infra',
    label: 'Data & infrastructure',
    mark: 'copper',
    items: [
      { name: 'AWS', icon: 'aws' },
      { name: 'MongoDB', icon: 'mongodb' },
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'MySQL', icon: 'mysql' },
      { name: 'SQLite', icon: 'sqlite' },
      { name: 'Docker', icon: 'docker' },
      { name: 'Ray', icon: 'ray' },
      { name: 'Git', icon: 'git' },
      { name: 'Linux', icon: 'linux' },
      { name: 'FreeBSD', icon: 'freebsd' },
    ],
  },
]

export const facts = {
  school: {
    id: 'school',
    kind: 'school',
    title: 'Indian Institute of Information Technology, Pune',
    place: 'B.Tech, Computer Science and Engineering',
    detail: 'CGPA 7.82',
    start: '2023',
    end: '2027',
    tech: [],
    url: null,
  },
  futures: {
    id: 'futures',
    kind: 'role',
    title: 'Quant & Algo Intern',
    place: 'Futures First',
    detail: 'On-site',
    start: 'Jul 2026',
    end: 'Present',
    tech: ['Python', 'FastAPI', 'ZeroMQ', 'Kafka', 'Redis', 'Kubernetes', 'React'],
    url: null,
  },
  freelance: {
    id: 'freelance',
    kind: 'role',
    title: 'Freelance Software Engineer',
    place: 'Ekmagnata',
    detail: 'Remote',
    start: 'Sep 2025',
    end: 'Oct 2026',
    tech: ['Flutter', 'Kotlin', 'FastAPI', 'MongoDB', 'AWS'],
    url: null,
  },
  arealis: {
    id: 'arealis',
    kind: 'role',
    title: 'Software Engineer Intern',
    place: 'Arealis.io',
    detail: 'Hybrid',
    start: 'Jun 2025',
    end: 'Aug 2025',
    tech: ['AWS Lambda', 'S3', 'Python', 'Next.js', 'TypeScript'],
    url: null,
  },
  vauleto: {
    id: 'vauleto',
    kind: 'project',
    title: 'Vauleto',
    place: 'Android and browser extension',
    detail: 'Encrypted document vault',
    start: null,
    end: null,
    tech: ['Flutter', 'Kotlin', 'SQLite', 'ML Kit', 'WebCrypto'],
    url: 'https://github.com/h4636oh/vauleto',
  },
  lth: {
    id: 'lth',
    kind: 'project',
    title: 'LTH on FSL',
    place: 'Research reproduction',
    detail: 'Team of four',
    start: null,
    end: null,
    tech: ['PyTorch', 'ProtoNet', 'ResNet-12', 'Conv-4'],
    url: 'https://github.com/h4636oh/LTH-on-FSL',
  },
  easyaudit: {
    id: 'easyaudit',
    kind: 'project',
    title: 'EasyAudit',
    place: 'Desktop, PySide6',
    detail: 'CIS benchmarks and ShogunScripts',
    start: null,
    end: null,
    tech: ['Python', 'PySide6', 'Bash', 'PowerShell', 'SQLite'],
    url: 'https://github.com/h4636oh/EasyAudit_QT',
  },
  anzen: {
    id: 'anzen',
    kind: 'project',
    title: 'Anzen',
    place: 'Web, peer to peer',
    detail: 'Encrypted chat',
    start: null,
    end: null,
    tech: ['React', 'WebRTC', 'FastAPI', 'IndexedDB', 'WebCrypto'],
    url: 'https://github.com/h4636oh/Anzen',
  },
  sih: {
    id: 'sih',
    kind: 'win',
    title: 'Smart India Hackathon',
    place: 'IIT Kharagpur',
    detail: 'Winner',
    start: 'Dec 2024',
    end: null,
    tech: [],
    url: null,
  },
  techx: {
    id: 'techx',
    kind: 'win',
    title: 'TechXcelerate',
    place: 'BITS Goa',
    detail: 'Winner',
    start: 'Feb 2025',
    end: null,
    tech: [],
    url: null,
  },
  hackin: {
    id: 'hackin',
    kind: 'win',
    title: 'HackIN',
    place: 'IIIT Pune',
    detail: 'Winner',
    start: 'Mar 2024',
    end: null,
    tech: [],
    url: null,
  },
}

export function span(fact) {
  if (!fact?.start) return ''
  if (!fact.end) return fact.start
  return `${fact.start} – ${fact.end}`
}

/**
 * Each job is a time card. sentence: the one-liner (also used by the desk PC).
 * tone, lead, spec, sections: the write-up shown when a card is opened, same markup as projects.
 */
export const career = [
  {
    id: 'futures',
    tone: 'indigo',
    sentence:
      'I designed and built a real-time market alerting platform from scratch, from the first sketch to production on Kubernetes.',
    lead: 'Traders can’t watch every instrument at once, so they lean on alerts that fire the moment something happens: a price crosses a level, volume bursts, liquidity vanishes from the book, or a hidden iceberg order gets eaten at one price. I was handed the alerts platform and rebuilt it from first principles: engine, backend, frontend and the pipeline that ships them.',
    spec: [
      ['Role', 'Quant & Algo Intern'],
      ['Owned', 'The alerting platform, end to end'],
      ['Commits', '290+'],
    ],
    sections: [
      {
        heading: 'From one process to many',
        figure: { value: '3', label: 'stages the engine went through' },
        body: [
          'The old engine ran every rule inside one process that polled its database. One bad tick could stop alerts for everyone. I replaced it with an ==event-driven, multi-process engine==, built in three steps.',
          '> **1.** a single-process MVP · **2.** supervised processes talking over ZeroMQ IPC · **3.** a shared-memory ring buffer for the hottest tick path',
          'Each alert family lives in its own OS process under `supervisord`, so a crash in one detector restarts that process and nothing else. Inside a worker, every message is isolated: a malformed tick is logged and skipped.',
          'On the ring, ingestion writes a tick into a fixed slot, then bumps a sequence number. Each worker keeps its own cursor and reads in place, ==no copies, no syscalls==. A slow reader notices it was lapped and resyncs.',
        ],
      },
      {
        heading: 'Detectors that keep up',
        figure: { value: '36+', label: 'alert types, each built around one data structure' },
        body: [
          'Every tick has to be checked, so each detector is designed so the work per tick stays **constant or logarithmic**.',
          '**Sliding windows** (volume bursts, volume delta, rolling VWAP) keep a deque plus running sums. Each event enters once and leaves once, so updates are amortised `O(1)`, however long the window.',
          '**Icebergs** use a map from price to a pair of stacks. Aggressor prints push, opposite prints pop, and an alert re-fires only at doubling thresholds (T, 2T, 4T…), so a growing iceberg informs without flooding.',
          '**Combined alerts** like “A AND (B OR C), then D within 30 s” compile into an expression tree, evaluated bottom-up over sorted trigger times. A backtracking pass recovers exactly which events made it fire, so the user sees why.',
          '> An inverted index from instrument to alert ids sends each tick only to the alerts that care, instead of scanning all of them.',
        ],
      },
      {
        heading: 'Scaling out',
        figure: { value: '0', label: 'downtime per deploy, thanks to rolling updates' },
        body: [
          'Alert changes arrive from database change streams instead of polling, so a new alert is live in under a second.',
          'Backend and engine pods are ==stateless==. **Kafka** carries alert commands, partitioned by instrument shard, and breaches, written with `acks=all` and committed only after they’re stored, so a crash replays instead of losing one. **Redis** holds shard leases, checkpoints and cross-pod WebSocket routing.',
          'I also owned delivery: Docker images, Kubernetes Deployments and StatefulSets, and GitLab CI/CD that lints, tests, builds and rolls out behind readiness probes.',
        ],
      },
      {
        heading: 'How fast',
        figure: { value: '≤105 µs', label: 'p99 for the heaviest detector' },
        body: [
          'I benchmarked the production detectors on 200,000 synthetic ticks each. Simple checks take **0.3 µs**, windowed and per-price ones 1 to 6 µs, and the combined-pattern tree **76 µs** at the median.',
          'It shipped with **856** automated tests and a full end-to-end API suite, and creating 3,000 alerts in one request takes **645 ms**. It’s now the base the rest of the team builds on.',
        ],
      },
    ],
    table: {
      after: 'How fast',
      caption: 'Per-tick cost of the detection code (200,000 ticks each)',
      columns: ['', 'p50 (µs)', 'p99 (µs)'],
      rows: [
        ['Last price check', '0.30', '0.54'],
        ['Volume burst (deque)', '1.76', '3.04'],
        ['Iceberg (per-price stacks)', '5.18', '14.46'],
        ['10-level book ratio', '12.43', '35.13'],
        ['Combined AND/OR tree', '76.07', '105.14'],
      ],
    },
  },
  {
    id: 'freelance',
    tone: 'emerald',
    sentence:
      'I built Ekmagnata, a focus app for students: Flutter and Kotlin on the phone, FastAPI and MongoDB behind it, deployed on AWS.',
    lead: 'Ekmagnata is a study companion: start a focus timer, and the phone keeps you honest. I built both halves, the Flutter app with its native Android pieces, and the FastAPI backend it talks to.',
    spec: [
      ['Role', 'Freelance, sole engineer'],
      ['Built', 'The app and the backend'],
      ['Runs on', 'Android and iOS, backend on AWS'],
    ],
    sections: [
      {
        heading: 'Blocking distractions',
        figure: { value: '200 ms', label: 'between foreground-app checks' },
        body: [
          'During a focus session, a Kotlin **foreground service** watches which app is in front using `UsageStatsManager` events. If it’s one you blocked, an ==overlay covers it== and sends you back.',
          '> It checks once right away before its first wait, so an app reopened from Recents can’t slip through.',
        ],
      },
      {
        heading: 'Works offline',
        body: [
          'Timer starts, ends and finished sessions go into a ==persistent sync queue== first. When the connection comes back, the queue replays in order, so a session done in a dead zone still counts.',
          'Hours, streaks and goals per subject feed an analytics page, and achievements pay out in-app coins for milestones.',
        ],
      },
      {
        heading: 'Accounts',
        figure: { value: '3', label: 'ways to sign in: email, Google, Apple' },
        body: [
          'Email sign-up is verified with a one-time code, sent through **SES** in a background task. Google and Apple sign-ins verify the provider’s token on the server.',
          'Access tokens are short-lived JWTs. Refresh tokens are random, ==stored only as hashes==, and rotated on every refresh. Profile pictures live in **S3**.',
        ],
      },
    ],
  },
  {
    id: 'arealis',
    tone: 'copper',
    sentence:
      'I spent the summer on a serverless pipeline (Lambda, S3), a fraud-detection module in Python, and full-stack features in Next.js.',
    lead: 'A summer internship spread across the stack: serverless data plumbing, a fraud-detection module, and product features on the web app.',
    spec: [
      ['Role', 'Software Engineer Intern'],
      ['Worked on', 'Backend, ML module, web app'],
    ],
    sections: [
      {
        heading: 'What I worked on',
        body: [
          'A **serverless pipeline** on AWS Lambda and S3.',
          'A **fraud-detection module** in Python.',
          'Full-stack features in **Next.js** and TypeScript.',
        ],
      },
    ],
  },
]

export const projectOrder = ['vauleto', 'lth', 'easyaudit', 'anzen']

// Drop a file in public/projects and set the path here, for example '/projects/vauleto.jpg'.
export const projectImages = {
  vauleto: null,
  lth: null,
  easyaudit: null,
  anzen: null,
}

export const projectSentences = {
  vauleto:
    'My IDs and papers were scattered across my gallery and my mail, so I built an offline vault for them. It encrypts everything on the phone and can send a field to my laptop over Wi-Fi.',
  lth: 'Four of us rebuilt a paper on lottery tickets in few-shot learning from scratch. Our pruned ProtoNet ended up beating both the dense one and the paper.',
  easyaudit:
    'Running CIS benchmark checks by hand is miserable, so I wrapped over a thousand of them in a desktop app. Then I pulled the runner out and made it its own tool.',
  anzen:
    'A chat app where the server never sees a single message. It only helps two browsers find each other, then gets out of the way.',
}

/**
 * The write-up shown when a project card is opened.
 * tone: the card's colour (see .tone-* in index.css). spec: label/value rows in the header.
 * sections: heading, optional margin figure, and body blocks. A block starting with "> " is an
 * indented note, "$ " an indented code block. Inline: **bold**, ==highlight==, `code`.
 * table: optional results grid, shown after the section named in table.after.
 */
export const projectDetails = {
  vauleto: {
    tone: 'mint',
    spec: [
      ['What', 'Encrypted vault for IDs and papers'],
      ['Runs on', 'Android 7+, plus a Chrome or Firefox extension'],
    ],
    sections: [
      {
        heading: 'Where the data lives',
        figure: { value: 'AES-256', label: 'GCM on every record' },
        body: [
          'Every document is a row in SQLite, and the payload is ==AES-256-GCM encrypted JSON==. Early on, opening the app was slow because it decrypted every photo before showing the list. So in schema v2 I moved attachments into their own table. Now the list shows up first and the photos follow.',
          'The database key is **never stored in the clear**. It’s wrapped by an Android Keystore key that needs you to authenticate, and I unwrap it through a `BiometricPrompt` `CryptoObject`, once per unlock on Android 11+.',
          '> Fun bug: enrolling a new fingerprint silently kills that Keystore key. The first version crashed. Now it catches `KeyPermanentlyInvalidatedException` and walks you back in.',
          'Backups use **Argon2id + AES-256-GCM**, Android cloud backup is off, and `FLAG_SECURE` keeps the vault out of screenshots and the recents screen.',
        ],
      },
      {
        heading: 'Reading a card',
        figure: { value: '30 s', label: 'until a copied number leaves the clipboard' },
        body: [
          'Everything runs on the phone with ML Kit: text recognition, the document scanner, and barcodes. A field detector guesses which text is a name, a number, or a date. Passports and ID cards get a proper **MRZ parser**, and its check digits catch the OCR’s mistakes.',
          'When you share, a mask editor lets you black out parts of the scan first. The PDF export only includes the pages and fields you picked.',
        ],
      },
      {
        heading: 'Phone to browser, no server',
        figure: { value: '~60 ms', label: 'to reconnect to a known phone' },
        body: [
          'I wanted to fill forms on my laptop without typing my passport number again. The catch: ==no server, no account, no cloud==.',
          'Pairing runs backwards from most apps. The **browser** makes a long-term X25519 key and a 32-byte secret `S`, then shows them as a QR code for the phone to scan:',
          '$ vauleto-pair:2:<extension public key>:<S>:<browser name>',
          'Every session then mixes **three X25519 results** into HKDF-SHA256, salted with `S` and bound to a transcript of every public value. Each direction gets its own AES-256-GCM key:',
          '$ OKM = HKDF-SHA256(dh1 || dh2 || dh3, salt = S, info = transcript)',
          '> A low-order point aborts the handshake, and so does anything that hasn’t finished within 5 seconds.',
        ],
      },
      {
        heading: 'Finding the phone',
        figure: { value: '1 h', label: 'between rotations of the phone’s .local name' },
        body: [
          'This was the hardest part. A browser **can’t send UDP, can’t browse mDNS, and can’t even see its own LAN IP**, so I had to build discovery out of the few things it can do.',
          'Every probe carries an HMAC tag over a fresh nonce and the time. The phone remembers nonces for two hours, so replays don’t work. Anyone without a pairing gets a TCP accept and an instant hang-up. No banner, no status code, nothing that says “Vauleto lives here.”',
          'The phone also answers mDNS, but only for a name derived from `S` that changes every hour. The extension races four searches at once:',
          '> **1.** addresses it already knows · **2.** that hourly `.local` name · **3.** spotting live subnets by how fast their gateway refuses a closed port · **4.** plain /24 sweeps, all kept under Chrome’s 256-socket limit',
        ],
      },
      {
        heading: 'Shipping it',
        figure: { value: '40+', label: 'test files, end-to-end link tests included' },
        body: [
          'The Kotlin side handles the Keystore, PDF page rendering, QR scanning, WorkManager expiry reminders, and a home-screen widget. A GitHub Actions release job builds split-ABI APKs with `SHA256SUMS`, a signed Firefox XPI, and a Chrome zip. The link tests run the real server against a fake Keystore, which caught more bugs than I want to admit.',
        ],
      },
    ],
    links: [{ label: 'Website', href: 'https://vauleto.h4636oh.com/' }],
  },
  lth: {
    tone: 'violet',
    spec: [
      ['What', 'Paper reproduction'],
      ['Team', 'Four of us'],
      ['Data', 'Mini-ImageNet, CUB-200'],
    ],
    sections: [
      {
        heading: 'What we tested',
        body: [
          'The **lottery ticket hypothesis** says a big network hides a much smaller subnetwork that trains just as well from the same starting weights. We wanted to know two things: ==does that hold for few-shot classifiers==, and do the tickets still work when the domain shifts from Mini-ImageNet to CUB-200 birds?',
        ],
      },
      {
        heading: 'Two ways to train',
        figure: { value: '2,000', label: 'episodes per epoch for ProtoNet' },
        body: [
          '**Pretrain** trains a normal classifier on the 64 base classes with a cosine-similarity head, then gets tested episodically on classes it has never seen. **Prototypical Networks** train on episodes from the start: 5-way tasks, 1 or 5 shots, 15 queries per class. We ran both on Conv-4 and ResNet-12, with fixed seeds so the runs could be repeated.',
        ],
      },
      {
        heading: 'Pruning',
        figure: { value: '90%', label: 'of conv weights removed at the highest level' },
        body: [
          'Pruning is global and by magnitude. Take `|w|` across every `Conv2d` layer, find the cut-off, and mask everything below it:',
          '$ threshold = topk(|w|, k = p · N, smallest)[-1]   for p in {10, 50, 90}',
          'Then comes the part that makes it a lottery ticket: the surviving weights **rewind to `W_init`**, the weights from before any training, and retrain with AdamW and `MultiStepLR(60, 80)`.',
          '> To keep the sparsity exact, the gradients of pruned weights are zeroed after every `backward()`, and the mask is applied again after every optimiser step.',
        ],
      },
      {
        heading: 'What came out',
        figure: { value: '67.15%', label: '5-shot accuracy with half the weights gone' },
        body: [
          'Our Conv-4 ProtoNet beat the paper at every sparsity, and ==with half its weights pruned it beat the dense version==. Pretrain was more fragile and dropped from 61.74% to **55.97%** at 90%. On CUB, with no fine-tuning, the 5-shot ProtoNet went from 45.93% to 43.50% at 90% sparsity.',
          '> Every number is a mean over 2,000 test episodes, with a 95% confidence interval.',
        ],
      },
    ],
    table: {
      after: 'What came out',
      caption: 'Conv-4, 5-way 5-shot, Mini-ImageNet accuracy (%)',
      columns: ['', 'Paper ProtoNet', 'Our ProtoNet', 'Our Pretrain'],
      rows: [
        ['Dense', '64.88', '66.35', '61.74'],
        ['10% pruned', '65.07', '66.66', '61.68'],
        ['50% pruned', '64.64', '67.15', '61.47'],
        ['90% pruned', '61.99', '64.22', '55.97'],
      ],
    },
    links: [{ label: 'Docs', href: 'https://h4636oh.com/docs-lth-on-fsl/' }],
  },
  easyaudit: {
    tone: 'amber',
    spec: [
      ['What', 'CIS benchmark auditor, plus a script runner'],
      ['Runs on', 'Ubuntu, RHEL 9, Windows'],
      ['UI', 'PySide6 and Qt Designer'],
    ],
    sections: [
      {
        heading: 'The catalogue',
        figure: { value: '1,033', label: 'audit scripts across three operating systems' },
        body: [
          '**291** Bash checks for Ubuntu, **247** for RHEL 9, and **495** PowerShell checks for Windows. Each file is named after its CIS control, so you can tell what it checks without opening it:',
          '$ scripts/audits/ubuntu/1.1.1.1.sh   # cramfs kernel module must not be loadable',
          'One JSON file per OS holds each control’s title, description, rationale, and remediation. Filter lists pick out ==Level 1 or Level 2, Workstation or Server==, plus the BitLocker controls on Windows.',
        ],
      },
      {
        heading: 'Running them',
        body: [
          'The app reads `/etc/os-release` to work out which OS it’s on, then picks the shell:',
          '$ bash 1.1.1.1.sh\n$ powershell.exe -ExecutionPolicy Bypass -File 18.10.9.1.1.ps1',
          'For each check it captures stdout, stderr, and the exit code, and stores the results in **SQLite** under a session ID, so you can regex-search old audits later. Every run also writes a timestamped log you can export to PDF.',
          '> The UI is a set of Qt Designer `.ui` pages, one per step (select, progress, results, remediation). The home screen shows the kernel, the CPU from `lscpu`, and BitLocker status.',
        ],
      },
      {
        heading: 'ShogunScripts',
        figure: { value: '7', label: 'interpreters, picked by file extension' },
        body: [
          'Halfway through, I noticed the runner was the useful part. So I ==pulled it out into its own app==. Pick a folder, filter scripts by name or regex, and run the batch. The interpreter comes from the extension: `.py .sh .pl .rb .js .php .ps1`.',
          'Each script runs under `subprocess.Popen` with stderr merged into stdout. The output streams line by line into its own log, with the exit code saved next to it, all in a timestamped run folder.',
          '> Scripts run one after another, not in parallel. `QTimer.singleShot` gives Qt’s event loop a turn between them, so the window never freezes, and Stop kills the child process.',
          'Small touches: the PDF export embeds DejaVu so non-ASCII output survives, `QFileSystemWatcher` hot-reloads the stylesheet while I edit it, and one PyInstaller spec builds both the Linux and Windows packages.',
        ],
      },
    ],
    links: [{ label: 'ShogunScripts', href: 'https://github.com/h4636oh/shogun_scripts' }],
  },
  anzen: {
    tone: 'sky',
    spec: [
      ['What', 'Peer-to-peer chat, with files'],
      ['Runs on', 'Any modern browser'],
      ['Server', 'FastAPI, for signalling only'],
    ],
    sections: [
      {
        heading: 'What the server knows',
        figure: { value: '0', label: 'messages that ever reach the server' },
        body: [
          'The backend is one FastAPI WebSocket, `/ws/{room}`. It passes SDP offers, answers, and ICE candidates between browsers ==without reading or logging them==. Who’s online lives in memory and disappears when they disconnect.',
          'The database stores **room names and bcrypt hashes** (cost 12). That’s it.',
        ],
      },
      {
        heading: 'The mesh',
        figure: { value: 'n − 1', label: 'peer connections per browser' },
        body: [
          'Every pair of people in a room gets its own `RTCPeerConnection` and data channel, so a room is a full mesh, and DTLS encrypts every link end to end.',
          '> Messages sent before a channel finishes opening wait in a per-peer queue and flush on `open`. Before I added that, the first message in a new room just vanished.',
          'STUN handles most networks. For the strict ones there are TURN relays over UDP, TCP, and TLS on port 443.',
        ],
      },
      {
        heading: 'Files',
        figure: { value: '16 KB', label: 'per chunk on the data channel' },
        body: [
          'A file goes out as a small JSON header followed by binary chunks, and comes back together as a `Blob` with its original MIME type. Images and videos preview inline, and you can send a photo straight from the camera.',
        ],
      },
      {
        heading: 'On disk',
        figure: { value: '100k', label: 'PBKDF2 iterations for the local key' },
        body: [
          'Your messages, rooms, and identity are stored in IndexedDB, ==encrypted with AES-256-GCM==. The key comes from your app password:',
          '$ key = PBKDF2(password, salt per install, 100 000 rounds) → AES-GCM-256',
          'A lock screen sits in front of everything, and **Clear Chat** wipes the whole store.',
        ],
      },
    ],
    links: [],
  },
}

export const achievements = ['sih', 'techx', 'hackin']

/** What I built at each hackathon. Same markup as project copy: **bold**, ==highlight==, `code`, "> " notes, "$ " code. */
export const achievementDetails = {
  sih: {
    tone: 'saffron',
    year: '2024',
    built: 'EasyAudit',
    clock: '24 h',
    team: 6,
    lead: 'Our problem was auditing a Windows 11 or Linux machine against the CIS Benchmarks. Six of us built EasyAudit, a desktop app that runs over a thousand checks and reports what fails. It won the 24-hour final at IIT Kharagpur.',
    spec: [
      ['Problem', 'SIH1679: an audit script for Windows 11 and Linux, as per the CIS Benchmarks'],
      ['Team', 'Six of us'],
      ['My part', 'All the RHEL 9 scripts, and the app that runs every script'],
      ['Final', '24 hours'],
      ['Prize', '₹50,000'],
      ['Stack', 'Bash, PowerShell, Python, PySide6, SQLite'],
    ],
    sections: [
      {
        heading: 'The problem',
        figure: { value: '1,033', label: 'audit scripts across three OSes' },
        body: [
          'A CIS Benchmark is a few hundred hardening checks for one OS. Each one has an ID like `1.1.2.3.1`, a **level** (L1 or L2) and a **profile** (Workstation or Server). Checking them by hand on a single machine takes days.',
          'The brief asked for a tool that runs the checks itself and reports ==pass or fail== on **Windows 11, Ubuntu and RHEL 9**.',
          'We split the work by OS, with one script per control, named after its ID:',
          '> **495** PowerShell scripts for Windows, **291** bash scripts for Ubuntu, and **247** bash scripts for RHEL 9.',
        ],
      },
      {
        heading: 'My scripts: RHEL 9',
        figure: { value: '247', label: 'RHEL 9 controls, each its own script' },
        body: [
          'Every script is ==read-only==: it checks and never fixes. The **exit code** is the result: `0` is a pass, and anything else is a fail, with the reason on stdout.',
          'Most checks combine `grep` over config files, `stat` on owners and modes, `systemctl is-enabled`, `sysctl` and `rpm`/`dnf` queries.',
          'Take control 1.2.2.1, "updates are installed". `dnf check-update` exits with **100** when updates are pending, so the script treats that as a fail. It then asks dnf whether a reboot is still due:',
          '$ dnf check-update          # 100: updates pending\n$ dnf needs-restarting -r   # 1: reboot due',
        ],
      },
      {
        heading: 'My other part: the runner',
        body: [
          'A desktop app in **Python** and **PySide6** (Qt 6), with screens laid out in Qt Designer `.ui` files.',
          'It reads `/etc/os-release` to tell Ubuntu from RHEL and treats anything else as Windows. Bash scripts get `chmod 755` and run under `bash`. PowerShell ones run with `-ExecutionPolicy Bypass -File`, so unsigned scripts still run.',
          'Filters map **profile × level** to lists of control IDs:',
          '> Workstation L1/L2 and Server L1/L2 on Linux, plus a **BitLocker** set that only turns on for Windows.',
          'Scripts run one at a time through `subprocess.run`. Between scripts the app calls `processEvents()`, so the progress screen keeps moving without a worker thread.',
          'Each run is a session. Every script\'s name, stdout, stderr, exit code and timestamp go into ==SQLite== (`audit_results.db`), with a plain-text log alongside. The results screen is searchable and exports to PDF with `fpdf`.',
        ],
      },
    ],
  },
  techx: {
    tone: 'teal',
    year: '2025',
    built: 'Athena',
    clock: '24 h',
    team: 6,
    lead: 'At BITS Goa we built Athena, a chat app where the AI\'s answer decides the interface. Ask for a bus, a flight or a movie, and instead of a paragraph you get real cards you can book from. I built the whole app side.',
    spec: [
      ['Built', 'Athena: a booking assistant with a UI generated from the AI\'s answer'],
      ['Team', 'Six of us'],
      ['My part', 'The whole frontend'],
      ['Clock', '24 hours'],
      ['Prize', '₹50,000'],
      ['Stack', 'Flutter, Dart, flutter_animate, url_launcher'],
    ],
    sections: [
      {
        heading: 'The idea',
        figure: { value: '11', label: 'card types the AI can answer with' },
        body: [
          'Chat assistants answer a booking question with text. We wanted the answer ==to be the interface==: ask for buses to Pune and you get bus cards with times, seats, price and a book button.',
          'The backend ran the model and the data sources, and replied with **JSON**: a `type` and a `data` list. The app only has to decide how to draw it.',
        ],
      },
      {
        heading: 'Server-driven UI',
        figure: { value: '~3k', label: 'lines of Dart' },
        body: [
          'Every reply has the same shape:',
          '$ { "type": "bus",\n$   "data": [\n$     { "busName": "…",\n$       "departureTime": "…",\n$       "finalPrice": "…",\n$       "url": "…" } ] }',
          'A `switch` on `type` picks one of eleven widgets:',
          '> **bus, airplane, uber, amazon, airbnb, booking, restaurant, fashion, movie list, movie timings** and a **perplexity**-style answer card.',
          'An unknown `type` falls back to a ==plain text bubble==, so a new card on the server never crashes an older app.',
          'First, `data` is normalised to `List<Map<String, String>>`. Every card reads plain strings, so the server can\'t break a layout by sending a number where text was expected.',
          'Each card ends in a **deep link**. Book opens the provider\'s own page in its app through `url_launcher`.',
        ],
      },
      {
        heading: 'The chat itself',
        body: [
          'The full conversation goes with every request, so the model has context for follow-ups like "something later in the evening".',
          'Requests run on a cancellable `http.Client` with a **60 s** timeout. The stop button closes the client, then removes the loading bubble and the message that started it.',
          'You can also ask with a photo:',
          '> it is picked with `image_picker`, compressed to JPEG quality 80 with `flutter_image_compress`, then Base64-encoded and posted.',
          'Messages fade and slide in with `flutter_animate` over 300 ms. Since it\'s Flutter, the same code builds for Android, iOS, web and desktop.',
        ],
      },
    ],
  },
  hackin: {
    tone: 'rose',
    year: '2024',
    built: 'KnowMyCollege',
    clock: '12 h',
    team: 4,
    lead: 'Rank lists sort colleges by one number. At HackIN, four of us built a ranker that scores every college against your own priorities: placements, coding culture, campus, fests, location and branch. We built it in 12 hours.',
    spec: [
      ['Built', 'KnowMyCollege: a college ranker weighted by what you care about'],
      ['Team', 'Four of us'],
      ['My part', 'A bit of everything: data, scoring, Flask and the AI chat'],
      ['Clock', '12 hours'],
      ['Prize', '₹10,000'],
      ['Stack', 'Python, Flask, pandas, LangChain, Gemini, FAISS'],
    ],
    sections: [
      {
        heading: 'The data',
        figure: { value: '217', label: 'college and branch rows across 23 IITs' },
        body: [
          'One CSV with one row per **college × branch**, holding its state, campus size and JoSAA **closing rank**.',
          'On top of that, each row has scores for the things rank lists skip:',
          '> placements, coding culture, cultural activity, higher studies, brand value and entrepreneurship.',
        ],
      },
      {
        heading: 'The score',
        figure: { value: '±2,000', label: 'rank window around yours' },
        body: [
          'The form asks for your **JEE rank**, a weight for each factor, and your top states and branches in order.',
          'Each row is scored like this:',
          '$ score = 3·placement·p + 2·coding·c\n$       + 0.5·campus·s  + 2·culture·u\n$       + 4·startup·e   + brand·b\n$       + higher_ed·(100 if wanted)\n$       + location      + 5·branch',
          'Ordered picks lose weight fast. States score as squares (**100, 81, 64 … 9**) and branches drop in steps of 12 (**100, 88 … 16**), so your first choice counts far more than your fifth.',
          'Rows are sorted by score, then filtered to closing ranks ==within 2,000 of yours==. You see stretch options, not just safe ones.',
        ],
      },
      {
        heading: 'Around it',
        body: [
          'A **Flask** app with the form, a page per college listing every branch with its closing rank, and a side-by-side compare of two picks.',
          'An AI counsellor chat, built as retrieval over a college PDF:',
          '> split into 1,000-character chunks with 200 overlap, embedded with Google\'s `embedding-001` into a **FAISS** index, then **Gemini** answers from the closest chunks through LangChain.',
          'The prompt tells it to say "not available in the context" rather than guess.',
        ],
      },
    ],
  },
}

/** Page titles + default descriptions. Project pages derive from their entries. */
export const pages = {
  home: { title: site.name, description: site.description },
  about: {
    title: 'About Me',
    description: `About ${site.name}: CS student at IIIT Pune building systems, apps, and open source.`,
  },
  career: {
    title: 'Career',
    description: `Where ${site.name} has worked: Quant & Algo intern at Futures First, freelance engineer for Ekmagnata, and Arealis.io.`,
  },
  projects: {
    title: 'Projects',
    description: `Projects by ${site.name}: Vauleto, LTH on FSL, EasyAudit and ShogunScripts, and Anzen.`,
  },
  achievements: {
    title: 'Achievements',
    description: `${site.name} won Smart India Hackathon (EasyAudit), TechXcelerate (Athena), and HackIN (KnowMyCollege).`,
  },
  contact: {
    title: 'Contact Me',
    description: `Contact ${site.name} — email, GitHub, LinkedIn, and more.`,
  },
  missing: { title: 'Not found', description: 'That page is not on this site.' },
}

export function absoluteUrl(path = '/') {
  if (!path || path === '/') return `${site.url}/`
  return `${site.url}${path.startsWith('/') ? path : `/${path}`}`
}

export function sameAs() {
  return socials.map((item) => item.url).filter(Boolean)
}

/** Every public path for the sitemap (auto-grows with projects). */
export function sitemapPaths() {
  const paths = ['/', '/about', '/career', '/projects', '/achievements', '/contact']
  for (const id of projectOrder) paths.push(`/projects/${id}`)
  return paths
}

export function seoFor(route) {
  if (route.page === 'projects' && route.id) {
    const fact = facts[route.id]
    const sentence = projectSentences[route.id]
    if (fact) {
      return {
        title: `${fact.title} · ${site.name}`,
        description: sentence || `${fact.title} — a project by ${site.name}.`,
        url: absoluteUrl(`/projects/${route.id}`),
        type: 'website',
      }
    }
  }
  const page = pages[route.page] || pages.missing
  const path = route.page === 'home' || route.page === 'missing' ? '/' : `/${route.page}`
  return {
    title: route.page === 'home' ? page.title : `${page.title} · ${site.name}`,
    description: page.description,
    url: absoluteUrl(path),
    type: 'website',
  }
}

export function jsonLd() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.name,
      url: absoluteUrl('/'),
      description: site.description,
      inLanguage: site.lang,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: site.name,
      givenName: site.givenName,
      familyName: site.familyName,
      url: absoluteUrl('/'),
      email: site.email,
      jobTitle: site.jobTitle,
      address: { '@type': 'PostalAddress', addressCountry: 'IN' },
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: facts.school.title,
      },
      sameAs: sameAs(),
      knowsAbout: skills.flatMap((group) => group.items.map((item) => item.name)),
    },
  ]
}

export function robotsTxt() {
  return [`User-agent: *`, `Allow: /`, ``, `Sitemap: ${absoluteUrl('/sitemap.xml')}`, ``].join('\n')
}

export function sitemapXml() {
  const today = new Date().toISOString().slice(0, 10)
  const urls = sitemapPaths()
    .map(
      (path) => `  <url>
    <loc>${absoluteUrl(path)}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}

export function crawlerHtml() {
  const projectList = projectOrder
    .map((id) => {
      const fact = facts[id]
      return `<li><a href="${absoluteUrl(`/projects/${id}`)}">${fact.title}</a> — ${projectSentences[id]}</li>`
    })
    .join('')
  const socialList = socials.map((item) => `<li><a href="${item.url}">${item.label}</a></li>`).join('')
  return `<main>
  <h1>${site.name}</h1>
  <p>${site.description}</p>
  <p>${home.sub}</p>
  <h2>About</h2>
  <p>${about}</p>
  <h2>Projects</h2>
  <ul>${projectList}</ul>
  <h2>Contact</h2>
  <ul>
    <li><a href="mailto:${site.email}">${site.email}</a></li>
    ${socialList}
  </ul>
</main>`
}
