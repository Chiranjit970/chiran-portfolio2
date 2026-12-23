import certC1 from "./assets/cert-c1.jpg";
import certC2 from "./assets/cert-c2.jpg";
import certC3 from "./assets/cert-c3.jpg";
import certC4 from "./assets/cert-c4.jpg";
import certC5 from "./assets/cert-c5.jpg";
import certC6 from "./assets/cert-c6.jpg";
import certA1 from "./assets/cert-a1.jpg";
import certA2 from "./assets/cert-a2.jpg";
import certA3 from "./assets/cert-a3.jpg";
import certA4 from "./assets/cert-a4.jpg";

export const LINKS = {
  linkedin: "https://www.linkedin.com/in/chiran-nath-646893289",
  github: "https://github.com/Chiranjit970",
  email: "mailto:chiran.nath97@gmail.com",
  emailAddress: "chiran.nath97@gmail.com",
  phone: "tel:+918486027949",
  phoneDisplay: "+91 84860 27949",
  location: "Sixmile, Guwahati, Assam 781026",
  resume: "https://drive.google.com/file/d/1nBbvRbUMVf5cd-tbbuQQQ8sIErreJ4q4/view?usp=drivesdk",
  whatsapp: "https://wa.me/916001876383",
  instagram: "https://www.instagram.com/chiranslif?igsh=NWtxaHd1YzV3cml1",
  pg: "https://pglocator2.netlify.app/",
  form: "https://formsubmit.co/chiran.nath97@gmail.com",
};

export const NAV = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "whatido", label: "What I Do" },
  { id: "cases", label: "Case Studies" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

/** All sections, used by the side HUD / scroll spy. */
export const SECTIONS = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "whatido", label: "What I Do" },
  { id: "process", label: "Process" },
  { id: "cases", label: "Case Studies" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "archive", label: "Archive" },
  { id: "contact", label: "Contact" },
];

export const CREAM_SECTIONS = new Set(["about", "whatido", "process", "cases", "education"]);

export const SERVICES = [
  {
    title: "Business Operations",
    text: "Purchase orders, quotations, billing, inventory tracking, driver & dispatch coordination, and CRM operations that keep daily work moving.",
  },
  {
    title: "Process Improvement",
    text: "Mapping how work actually happens, spotting bottlenecks in order processing and records, and reducing unnecessary manual steps.",
  },
  {
    title: "AI & Automation",
    text: "Finding practical ways AI and automation can streamline routine operations, lead follow-ups and reporting without adding complexity.",
  },
  {
    title: "Digital Systems",
    text: "Building lightweight internal tools—like a web-based quotation tool—using modern web tech, spreadsheets and structured records.",
  },
];

export const STEPS = [
  { n: "01", title: "Understand", text: "Understand the business problem and how the current workflow actually operates." },
  { n: "02", title: "Map", text: "Break down the people, information, tools and process steps involved." },
  { n: "03", title: "Improve", text: "Identify unnecessary steps, bottlenecks, duplication and friction." },
  { n: "04", title: "Automate", text: "Use AI, automation or technology only where it genuinely adds value." },
  { n: "05", title: "Measure", text: "Evaluate whether the new workflow actually improved the outcome." },
];

export type CaseStudy = {
  cat: string;
  kind: string;
  title: string;
  problem: string;
  users?: string;
  didLabel: string;
  did: string;
  achievement?: string;
  tags: string[];
  status: string;
  link?: string;
  scene: "pin" | "cup" | "lens" | "coins";
};

export const CASES: CaseStudy[] = [
  {
    cat: "business tech",
    kind: "Student Accommodation Discovery & Management Platform",
    title: "PG Locator",
    problem: "Students struggle to discover suitable PG accommodation efficiently.",
    users: "Students, PG owners, administrators.",
    didLabel: "Approach & What I Did",
    did: "Built separate experiences for students, PG owners and administrators—covering product planning, UI/UX, system design, frontend development, database integration and admin workflows.",
    achievement: "Won 3rd Prize · Innovative Product Display",
    tags: ["React", "TypeScript", "Tailwind", "Supabase", "Node.js", "Maps"],
    status: "Prototype",
    link: LINKS.pg,
    scene: "pin",
  },
  {
    cat: "business",
    kind: "Business Workflow / Management System",
    title: "Smart Café Management System",
    problem:
      "Coordinating orders, inventory and day-to-day operations for a small food business needs a clear, single system rather than scattered manual tracking.",
    didLabel: "What I Did",
    did: "Designed the workflow and interface for order handling and operational tracking, focused on reducing manual coordination.",
    tags: ["Workflow Design", "UI/UX"],
    status: "Academic Project",
    scene: "cup",
  },
  {
    cat: "tech design",
    kind: "Information Discovery & User Workflow",
    title: "University & Job Discovery Platform",
    problem: "Students need one place to explore universities and job opportunities, instead of scattered sources.",
    didLabel: "What I Did",
    did: "Planned and designed a responsive interface with search filters, recommendation sections and clear navigation for desktop and mobile.",
    tags: ["Figma", "Responsive Design"],
    status: "Design Prototype",
    scene: "lens",
  },
  {
    cat: "business tech",
    kind: "Data & Workflow-Oriented System",
    title: "Personal Finance Management System",
    problem: "People need a simple digital system to organise, log and monitor personal financial activities in real time.",
    didLabel: "What I Did",
    did: "Designed the system logic and transaction flow, and used a no-code platform to manage data without writing backend code.",
    tags: ["Replit", "No-Code", "Data Modeling"],
    status: "Prototype",
    scene: "coins",
  },
];

export const CASE_FILTERS = [
  { id: "all", label: "All" },
  { id: "business", label: "Business" },
  { id: "tech", label: "Tech" },
  { id: "design", label: "Design" },
];

export const EXPERIENCE = [
  {
    role: "Computer Operator",
    sub: "Sales, CRM & Logistics Operations Coordinator",
    org: "K. L. Equipments, Guwahati",
    kind: "Role",
    period: "Jun 2026 – Present",
    bullets: [
      "Prepares quotations, bills, proforma invoices and purchase orders",
      "Handles indoor sales, client price negotiation and operational decisions",
      "Manages CRM and lead follow-ups from IndiaMART and Justdial",
      "Coordinates company drivers for factory, office and client pickups & deliveries",
      "Oversees dispatch, supply chain support and client delivery updates",
      "Built a web-based quotation tool to simplify quotation preparation",
    ],
  },
  {
    role: "Computer Operator",
    sub: "Accounting, Operations, Inventory & Business Support",
    org: "Avian Test Lab Pvt. Ltd.",
    kind: "Role",
    period: "Mar 2026 – Jun 2026",
    bullets: [
      "Managed order processing, inventory tracking and daily supply coordination",
      "Coordinated with clients and internal teams for timely service delivery",
      "Maintained operational records, invoices and work orders accurately",
    ],
  },
  {
    role: "HR Recruiter Executive",
    org: "Elevate Consulting Group",
    kind: "Role",
    period: "Jan 2026 – Present",
    bullets: [
      "Manages recruitment inquiries and candidate communication end-to-end",
      "Evaluates candidate profiles and matches them against role requirements",
      "Coordinates schedules and updates between candidates and internal teams",
    ],
  },
  { role: "Senior Web Developer & Designer", org: "Centre For Philosophical Inquiry", kind: "Apprenticeship", period: "Mar 2026 – Present" },
  {
    role: "Social Media Manager",
    org: "AI Interview Agents",
    kind: "Internship",
    period: "Internship",
    bullets: [
      "Created posts, posters and videos for brand outreach",
      "Managed social media accounts and content publishing",
    ],
  },
  {
    role: "Frontend Developer",
    org: "UptoSkills",
    kind: "Internship",
    period: "Jun 2025 – Present",
    bullets: ["Built and maintained user-facing modules ensuring accuracy and responsiveness"],
  },
  {
    role: "Web Developer Intern",
    org: "Kodbud",
    kind: "Internship",
    period: "Internship",
    bullets: ["Worked on data-driven websites focused on improving usability"],
  },
  {
    role: "UI/UX Intern",
    org: "Cognifyz Technologies",
    kind: "Internship",
    period: "May – Jun 2025",
    bullets: ["Designed dashboards and booking-style user interfaces"],
  },
  {
    role: "Graphic Designer",
    org: "InAmigos Foundation",
    kind: "Internship",
    period: "Jun 2025 – Present",
    bullets: ["Created campaign visuals and branding material"],
  },
  { role: "Finance Intern (Trainee)", org: "CertiWise Hub", kind: "Internship", period: "Jun 2025 – Present" },
] as { role: string; sub?: string; org: string; kind: string; period: string; bullets?: string[] }[];

export const SKILLS = [
  {
    name: "Procurement & Billing",
    color: "#d6a553",
    items: ["Purchase Orders", "Quotations", "Proforma Invoices", "Billing", "Price Negotiation", "Invoice Records"],
  },
  {
    name: "Operations & Logistics",
    color: "#8fb4ff",
    items: ["Supply Chain Coordination", "Dispatch & Delivery", "Driver Coordination", "Order Processing", "Inventory Tracking", "Work Order Records"],
  },
  {
    name: "Records & Communication",
    color: "#b9a3ff",
    items: ["CRM Operations", "IndiaMART Leads", "Justdial Leads", "Client Communication", "Cross-functional Coordination", "Documentation"],
  },
  {
    name: "AI & Automation",
    color: "#6fd6c8",
    items: ["AI for Operations", "Prompt Engineering", "AI-Assisted Workflows", "Automation Tools", "Process Mapping"],
  },
  {
    name: "Technology & Web",
    color: "#ef8a6a",
    items: ["React", "TypeScript", "HTML / CSS", "Tailwind CSS", "Python (Basic)", "Git & GitHub", "SQL", "Supabase"],
  },
  {
    name: "Office & Creative Tools",
    color: "#a9d98a",
    items: ["MS Excel", "Microsoft Office", "Google Workspace", "Power BI", "Tally Prime", "Figma", "Canva"],
  },
];

export const EDUCATION = [
  {
    degree: "Master of Business Administration",
    field: "Business, Management & Marketing",
    school: "Sikkim Manipal University (Distance Education)",
    period: "Sep 2026 – Jun 2028",
    note: "Status: Pursuing",
  },
  {
    degree: "Bachelor of Computer Applications",
    field: "AI & Machine Learning",
    school: "Assam Down Town University",
    period: "2023 – 2026",
    note: "CGPA: 9.04",
  },
];

export const SCHOOLING = [
  {
    level: "Class 12 · AHSEC",
    school: "Aryan Senior Secondary School",
    period: "2023",
    score: "71.4%",
  },
  {
    level: "Class 10 · SEBA",
    school: "Holy Cross School, Silchar",
    period: "2021",
    score: "82.6%",
  },
];

export const ACHIEVEMENTS = [
  { title: "3rd Prize · Innovative Product Display", sub: "PG Locator project showcase" },
  { title: "2nd Prize · UI/UX Competition", sub: "Product & interface design" },
  { title: "Smart India Hackathon", sub: "College-level selection · 2024 & 2025" },
  { title: "Event Manager", sub: "DaVinci Coding Club" },
];

export type Cert = { org: string; title: string; img: string };

export const CERTS: Cert[] = [
  { org: "AWS Community Builders", title: "Frontend Development with React.js & JS", img: certC1 },
  { org: "Google Developer Students Clubs", title: "Instagram Clone using HTML, CSS, JS", img: certC2 },
  { org: "Google", title: "Introduction to Git & GitHub", img: certC3 },
  { org: "Microsoft Student Chapter (MSIT)", title: "Designing Portfolio Using Tailwind CSS", img: certC4 },
  { org: "Google Developers Group (GDG)", title: "Tailwind CSS: Style App like a Design Guru", img: certC5 },
  { org: "University of Pennsylvania", title: "Introduction to Java & OOP", img: certC6 },
];

export const CERTS_MORE: Cert[] = [
  { org: "Dartmouth", title: "C Programming: Getting Started", img: certA1 },
  { org: "Amazon AI Conclave (AWS & Intel)", title: "Certificate of Attendance", img: certA2 },
  { org: "Heleum", title: "HR Internship Certificate of Achievement", img: certA3 },
  { org: "DevTown", title: "Certificate of Appreciation / Participation", img: certA4 },
];

export const CERTS_EXTRA = [
  { org: "HackerRank", title: "Python (Basic)" },
  { org: "Coursera", title: "Git and GitHub" },
  { org: "Coursera", title: "C Programming" },
];

export const ARCHIVE = [
  { title: "Responsive Fitness App UI", sub: "UI/UX design", glyph: "ui" },
  { title: "Traffic Light Simulation", sub: "HTML/CSS interactive build", glyph: "light" },
  { title: "Wampus World Game", sub: "JavaScript logic game", glyph: "game" },
  { title: "Shoe Brand Logo", sub: "Logo design", glyph: "logo" },
  { title: "Poster Designs", sub: "NGO internship posters", glyph: "poster" },
  { title: "Podcast & Vlog Edits", sub: "Video editing", glyph: "video" },
  { title: "Lyrical & Music Video Edits", sub: "Video editing", glyph: "music" },
  { title: "Figma Internship Task", sub: "Responsive UI screens", glyph: "figma" },
];
