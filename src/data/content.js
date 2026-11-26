// All site content lives here. Edit this file to change what the page says.
// Anything set to null is hidden on the page until you fill it in.
// Source notes: content/content-draft.md (outside the repo).

const base = import.meta.env.BASE_URL;

export const profile = {
  name: 'John Leonard Salas',
  title: 'UI/UX designer, web developer and software developer',
  // Chosen by John on 2026-11-25.
  statement: 'I like making things out of what’s in my head: UI designs, graphics, and the apps behind them. AI helps me get from idea to working product.',
  status: 'Open to OJT from January 2027', // details (500 hours, on-site or remote) are in About, Journey and Contact
  location: 'Angeles City, Pampanga',
  timeZone: 'Asia/Manila',
  photo: `${base}profile.jpg`,
  // John's résumé with the phone number removed (approved 2026-11-26). Source: Downloads/John_Salas_Resume.pdf.
  resumeUrl: `${base}John-Salas-Resume.pdf`,
  email: 'johnsalasgt2@gmail.com',
  socials: [
    { label: 'GitHub', url: 'https://github.com/JohnLS2' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/johnls21/' },
    { label: 'Instagram', url: 'https://www.instagram.com/ehh.john/' },
    { label: 'Facebook', url: 'https://www.facebook.com/LeonardSalas21' },
  ],
};

// DRAFT written from what John has said about himself (2026-11-26). John to correct anything that isn't him.
export const about = [
  'I’m a Computer Science student at City College of Angeles, graduating in June 2027. I’ve been coding since 2021, but the part that pulls me in comes before the code: working out how something should look, feel and flow.',
  'I design screens in Figma and Stitch, then build them for real with React, Flutter and Firebase. AI tools let me take an idea from my head to a working app far faster than I could alone. Job ACcess, three apps I designed and built solo, is the proof.',
  'Alongside school I take freelance graphic design work: social media graphics, posters and logos. Before that I spent over a year in technical support, helping customers fix problems one step at a time.',
  'For my OJT I want to join a team that ships real products, and grow as a UI/UX designer who can also build what I design.',
];

export const jobAccess = {
  name: 'Job ACcess',
  tagline: 'Connecting Angeles City to the future',
  stage: 'Capstone project, final defense on December 11, 2026',
  // Live employer portal; the job seeker app is downloaded from there too (confirmed 2026-11-26).
  live: 'https://jobaccess.app',
  summary:
    'Job seekers take a skills assessment built around Angeles City schools and courses, then get jobs matched to what they can actually do. Employers post openings and review ranked applicants. Admins watch the whole platform live.',
  // Confirmed by John on 2026-11-25: he wrote all the code; teammates wrote the research paper.
  // Design tools from his résumé (2026-11-25): user flows, wireframes and UI in Figma and Stitch.
  role: 'Sole designer and developer. I mapped the user flows, wireframes and UI in Figma and Stitch, then built all three apps and the shared backend with AI-assisted tools; my teammates wrote the research paper.',
  // Real figures only. Test suites checked against GitHub on 2026-11-25: 17 (employer portal) + 19 (admin dashboard).
  facts: [
    { value: 1, label: 'developer: I built it solo' },
    { value: 3, label: 'apps on one shared backend' },
    { value: 36, label: 'automated test suites in the web apps' },
  ],
  // The job seeker's first run, from John's UI design document (Downloads/UI Design.pdf).
  flow: [
    { image: `${base}job-access-flow/step-1.jpg`, title: 'Welcome', detail: 'One clear way in: get started, or sign in.' },
    { image: `${base}job-access-flow/step-2.jpg`, title: 'Starting point', detail: 'Senior high or college graduate sets the path.' },
    { image: `${base}job-access-flow/step-3.jpg`, title: 'Degree', detail: 'The exact course, so the questions fit.' },
    { image: `${base}job-access-flow/step-4.jpg`, title: 'Core skills', detail: 'Skills and how strong each one is.' },
    { image: `${base}job-access-flow/step-5.jpg`, title: 'Results', detail: 'A score for every skill tested.' },
    { image: `${base}job-access-flow/step-6.jpg`, title: 'Matched jobs', detail: 'Recommended, saved and remote jobs.' },
  ],
  // Engineering decisions, taken from the code and READMEs.
  decisions: [
    { title: 'No secret keys on the phone', detail: 'The app asks Cloud Functions for AI quizzes and job listings, so the OpenAI and JSearch keys never ship inside the app.' },
    { title: 'One backend, three apps', detail: 'Seekers, employers and admins share one Firebase project, so a hire made in the employer portal shows up on the admin dashboard instantly.' },
    { title: 'Honest “online now” count', detail: 'Live presence uses Realtime Database disconnect detection, so the admin count reflects who is really connected, not a flag that goes stale.' },
    { title: 'Locked-down accounts', detail: 'Employers and admins sign in with two-factor authentication, admin access needs an allow-list, and sensitive actions are written to audit logs.' },
  ],
  // The three apps share one Firebase backend.
  backend: {
    name: 'Shared backend',
    parts: ['Firebase Auth', 'Firestore', 'Realtime Database', 'Cloud Functions'],
    services: ['OpenAI for skill quizzes', 'JSearch for outside job listings', 'Resend for email'],
  },
  apps: [
    {
      id: 'seeker',
      name: 'Job seeker app',
      platform: 'Mobile app, Flutter',
      // Showcase videos made by John (2026-11-26). Originals in content/videos/, compressed to 720p.
      video: {
        src: `${base}job-access-app-showcase.mp4`,
        preview: `${base}job-access-app-showcase-preview.mp4`,
        poster: `${base}job-access-app-showcase-poster.jpg`,
      },
      imageShape: 'wide',
      points: [
        'Skills assessment by senior high track or college course',
        'AI-generated quizzes, sent through a secure backend so no keys live in the app',
        'Job recommendations that show why each job matches',
        'CV editor that exports a PDF',
        'Community feed, saved jobs, application tracking and push notifications',
      ],
      stack: ['Flutter', 'Dart', 'Riverpod', 'Firebase', 'Google Sign-In'],
    },
    {
      id: 'employer',
      name: 'Employer portal',
      platform: 'Web app, React',
      video: {
        src: `${base}job-access-employer-showcase.mp4`,
        preview: `${base}job-access-employer-showcase-preview.mp4`,
        poster: `${base}job-access-employer-showcase-poster.jpg`,
      },
      imageShape: 'wide',
      points: [
        'Post jobs with the skills and location they need',
        'Review applicants ranked by their assessment results',
        'Two-factor sign-in, audit logs and archive rules',
        '17 unit test suites',
      ],
      stack: ['React 19', 'Vite', 'Tailwind CSS', 'Firebase', 'Framer Motion'],
    },
    {
      id: 'admin',
      name: 'Admin dashboard',
      platform: 'Web app, React',
      // Placeholder from John (2026-11-26): the login screen. Swap for a dashboard view with demo data later.
      image: `${base}project-job-access-admin.jpg`,
      imageAlt: 'Job ACcess admin portal sign-in screen: "Secure Admin Portal, Angeles City" with email and password fields on a dark green grid',
      imageShape: 'wide',
      points: [
        'Live count of who is using the app right now',
        'Hires split by senior high and college graduates',
        'Most-visited companies, PDF reports and audit logs',
        'Admin allow-list with two-factor sign-in',
      ],
      stack: ['React 19', 'Recharts', 'jsPDF', 'Cloud Functions'],
    },
  ],
};

export const otherWork = [
  {
    name: 'Sweat Hard Fitness Gym',
    kind: 'Freelance client project, 2023',
    summary: 'Website and staff system for a real gym in Pandan, Angeles City (now TP PowerHouse Gym). Visitors see membership plans and training programs; staff manage member records, payments and attendance without paper logbooks.',
    image: `${base}project-gym.png`,
    imageAlt: 'Sweat Hard Fitness Gym homepage with the headline "Sweat hard to change for the better"',
    stack: ['HTML', 'CSS', 'JavaScript'],
    live: 'https://johnls2.github.io/Gym-Advertisement/',
    code: 'https://github.com/JohnLS2/Gym-Advertisement',
  },
  {
    name: 'Diabetes Health Analytics',
    kind: 'Power BI dashboard',
    // From the repo README (2026-11-26).
    summary: 'Cleaned 100,000 patient records with the CLEAN framework (removed duplicates, fixed 35,816 missing smoking entries), modeled them as a star schema, and built a cross-filtering dashboard. Findings: blood glucose is the strongest marker, risk climbs sharply from age 60, and hypertension and diabetes often appear together.',
    image: `${base}project-diabetes.jpg`,
    imageAlt: 'Power BI dashboard: total patients, diabetes rate, average BMI and blood glucose, with charts by age group, gender, smoking history, race and location',
    stack: ['Power BI', 'DAX', 'Star schema', 'Data cleaning'],
    live: null,
    code: 'https://github.com/JohnLS2/Diabetes-Health-Analytics-Dashboard',
  },
];

// The stack, drawn as constellations. Each tool is a star: `icon` is a Simple Icons name
// (brand logo); tools without a free logo use `mono` (a monogram star) instead.
// x / y are positions in % inside the constellation's box; `links` join stars by index.
export const constellations = [
  {
    name: 'Frontend',
    tools: [
      { name: 'React', icon: 'siReact', x: 10, y: 34 },
      { name: 'JavaScript', icon: 'siJavascript', x: 29, y: 14 },
      { name: 'HTML', icon: 'siHtml5', x: 47, y: 34 },
      { name: 'CSS', icon: 'siCss', x: 36, y: 66 },
      { name: 'Tailwind CSS', icon: 'siTailwindcss', x: 63, y: 56 },
      { name: 'Vite', icon: 'siVite', x: 78, y: 22 },
      { name: 'Bootstrap', icon: 'siBootstrap', x: 91, y: 62 },
      { name: 'Framer Motion', mono: 'M', x: 70, y: 88 },
    ],
    links: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [6, 7], [7, 4]],
  },
  {
    name: 'Mobile',
    tools: [
      { name: 'Flutter', icon: 'siFlutter', x: 18, y: 28 },
      { name: 'Dart', icon: 'siDart', x: 78, y: 20 },
      { name: 'Riverpod', mono: 'Rp', x: 50, y: 78 },
    ],
    links: [[0, 1], [1, 2], [2, 0]],
  },
  {
    name: 'Backend and data',
    tools: [
      { name: 'Firebase', icon: 'siFirebase', x: 12, y: 30 },
      { name: 'Node.js', icon: 'siNodedotjs', x: 40, y: 14 },
      { name: 'Express', icon: 'siExpress', x: 68, y: 30 },
      { name: 'MySQL', icon: 'siMysql', x: 88, y: 72 },
      { name: 'Power BI', mono: 'BI', x: 46, y: 80 },
    ],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
  },
  {
    name: 'Design',
    tools: [
      { name: 'Figma', icon: 'siFigma', x: 12, y: 64 },
      { name: 'Stitch', mono: 'St', x: 36, y: 20 },
      { name: 'Photoshop', mono: 'Ps', x: 62, y: 72 },
      { name: 'Canva', mono: 'Cv', x: 88, y: 30 },
    ],
    links: [[0, 1], [1, 2], [2, 3], [0, 2]],
  },
  {
    name: 'AI and media',
    tools: [
      { name: 'ChatGPT', mono: 'GPT', x: 10, y: 32 },
      { name: 'Claude', icon: 'siClaude', x: 30, y: 76 },
      { name: 'Gemini', icon: 'siGooglegemini', x: 50, y: 22 },
      { name: 'Higgsfield', mono: 'H', x: 70, y: 74 },
      { name: 'Google Flow', mono: 'Fl', x: 90, y: 30 },
    ],
    links: [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [2, 4]],
  },
  {
    name: 'Workflow',
    tools: [
      { name: 'Git', icon: 'siGit', x: 12, y: 62 },
      { name: 'GitHub', icon: 'siGithub', x: 38, y: 22 },
      { name: 'Vercel', icon: 'siVercel', x: 66, y: 58 },
      { name: 'GitHub Pages', icon: 'siGithubpages', x: 90, y: 24 },
    ],
    links: [[0, 1], [1, 2], [1, 3]],
  },
];

// Oldest first. `when` is shown as written.
export const journey = [
  { when: 'May 2021', title: 'First line of code', detail: null },
  // Graduation year: ask John.
  { when: null, title: 'Angeles City Science High School', detail: 'Senior high school. Graduated with High Honors, GWA 95.' },
  // Confirmed 2026-11-25: the management system and the promo site are one project.
  { when: '2023', title: 'First client: Sweat Hard Fitness Gym', detail: 'Built a system for a local gym to manage member records, memberships, payments and attendance, so staff no longer needed logbooks.' },
  { when: 'Nov 2023 to Feb 2025', title: 'Technical support representative, UAS', detail: 'Hybrid role at Universal Access System & Solution in Angeles City. Helped Converge fiber subscribers fix connection, speed and modem problems, documented each case and escalated the rest for technician visits.' },
  { when: '2025', title: 'Data analytics course, 7-Analytics', detail: null },
  { when: '2026 to now', title: 'Freelance graphic designer', detail: 'Social media graphics, posters, logos and branding for clients, made in Photoshop, Canva and Figma.' },
  { when: 'May 2026', title: 'Started Job ACcess', detail: 'Began building the job seeker app, solo, as our capstone project.' },
  { when: 'Sep 2026', title: 'Employer portal and admin dashboard', detail: 'Grew Job ACcess into a three-app system on one backend.' },
  { when: 'Dec 11, 2026', title: 'Capstone final defense', detail: null },
  { when: 'Jan 2027', title: 'OJT, 500 hours', detail: 'Open to on-site or remote placements where I can design and build real products.' },
  { when: 'June 2027', title: 'BS Computer Science, City College of Angeles', detail: 'Expected graduation. Coursework includes Human-Computer Interaction, Software Engineering, Information Management, and Data Structures and Algorithms.' },
];

// From John's certificate PDFs (2026-11-26), newest first. Images in public/certificates/.
export const certificates = [
  { title: 'Introduction to AI Literacy and Responsible Use', issuer: 'CHED, with Mapúa University', date: 'Sep 2026', image: `${base}certificates/cert-ai-literacy.jpg` },
  { title: 'Introduction to Semiconductor Manufacturing', issuer: 'UP Open University, 16 hours', date: 'Aug 2026', image: `${base}certificates/cert-semi-intro.jpg` },
  { title: 'Industrial Electronics for Semiconductor Manufacturing (Foundation)', issuer: 'UP Open University, 16 hours', date: 'Aug 2026', image: `${base}certificates/cert-semi-electronics.jpg` },
  { title: 'Semiconductor Materials Physics (Foundation)', issuer: 'UP Open University, 16 hours', date: 'Aug 2026', image: `${base}certificates/cert-semi-physics.jpg` },
  { title: 'CCNA: Enterprise Networking, Security, and Automation', issuer: 'Cisco Networking Academy', date: 'Jun 2026', image: `${base}certificates/cert-ccna-ensa.jpg` },
  { title: 'CCNA: Switching, Routing, and Wireless Essentials', issuer: 'Cisco Networking Academy', date: 'Feb 2026', image: `${base}certificates/cert-ccna-srwe.jpg` },
];
