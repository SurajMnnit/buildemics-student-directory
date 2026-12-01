/**
 * Seeds 10 fictional sample students plus a demo account for reviewers.
 * All people, schools and projects here are made up.
 */
import { PrismaClient, type Profile } from "@prisma/client";
import bcrypt from "bcryptjs";
import { buildSearchText } from "../src/lib/profile";

const prisma = new PrismaClient();

type Seed = Partial<Profile> & {
  name: string;
  slug: string;
  research?: object[];
  projects?: object[];
  links?: object[];
};

const students: Seed[] = [
  {
    name: "Aanya Sharma",
    slug: "aanya-sharma",
    headline: "Grade 11 student mapping urban heat islands in Bengaluru with satellite data",
    bio: "Aanya studies how tree cover and built-up area shape neighbourhood temperatures. Working with a PhD mentor in climate science, she combined Landsat thermal imagery with ward-level land-use data and presented her findings at a city sustainability forum.",
    school: "Greenwood High International School",
    grade: "Grade 11",
    location: "Bengaluru, India",
    skills: ["Python", "Google Earth Engine", "GIS", "Data analysis", "Pandas", "Scientific writing"],
    subjects: ["Climate Science", "Environmental Science", "Geography"],
    research: [
      {
        title: "Urban heat islands and tree cover across Bengaluru wards",
        summary: "Used 5 years of Landsat 8 land-surface temperature data to show wards with under 10% canopy run up to 4.2°C hotter in summer afternoons.",
        mentor: "Dr. Meera Iyer (PhD, Atmospheric Science)",
        year: "2026",
        link: "",
      },
    ],
    projects: [
      { title: "ShadeMap BLR", summary: "Interactive web map ranking wards by heat risk and suggesting tree-planting priorities.", tech: ["JavaScript", "Leaflet", "Earth Engine"], link: "" },
    ],
    links: [{ label: "GitHub", url: "https://github.com/" }],
    isResearcher: true,
    researchProgram: "Buildemics Climate Research Cohort, Summer 2026",
  },
  {
    name: "Rohan Mehta",
    slug: "rohan-mehta",
    headline: "Class 12 student training ML models to detect crop disease from leaf photos",
    bio: "Rohan builds computer-vision tools for smallholder farmers. During his Buildemics programme he fine-tuned a lightweight CNN on tomato and potato leaf images and tested it on photos taken by farmers in his family's village.",
    school: "Delhi Public School, R.K. Puram",
    grade: "Class 12",
    location: "New Delhi, India",
    skills: ["Python", "PyTorch", "Computer vision", "Machine learning", "Data labelling", "Flask"],
    subjects: ["Computer Science", "Agriculture", "Artificial Intelligence"],
    research: [
      {
        title: "Low-cost crop disease detection on mobile phones",
        summary: "Fine-tuned MobileNetV3 on 14k leaf images; reached 93% accuracy on field photos after adding augmentation for blur and low light.",
        mentor: "Dr. Arjun Rao (PhD, Computer Vision)",
        year: "2025-2026",
        link: "",
      },
    ],
    projects: [
      { title: "LeafDoc", summary: "Android-friendly web app that diagnoses leaf disease offline and suggests treatments in Hindi.", tech: ["PyTorch", "ONNX", "Flask"], link: "" },
      { title: "School robotics team lead", summary: "Led a 6-person team to the national round of a line-following robot competition.", tech: ["Arduino", "C++"], link: "" },
    ],
    links: [{ label: "GitHub", url: "https://github.com/" }],
    isResearcher: true,
    researchProgram: "Buildemics AI Research Programme 2025",
  },
  {
    name: "Ishita Banerjee",
    slug: "ishita-banerjee",
    headline: "Grade 10 student researching microplastics in Kolkata's freshwater lakes",
    bio: "Ishita is curious about the plastics we can't see. With a mentor in environmental chemistry she designed a low-cost filtration and staining method to count microplastic particles in lake water samples.",
    school: "La Martiniere for Girls",
    grade: "Grade 10",
    location: "Kolkata, India",
    skills: ["Lab techniques", "Microscopy", "Sampling design", "Excel", "Scientific writing"],
    subjects: ["Chemistry", "Environmental Science"],
    research: [
      {
        title: "Microplastic density in Rabindra Sarobar and Subhas Sarobar",
        summary: "Collected 24 samples over 3 months; found 2.3x higher fibre counts near outflows, suggesting laundry wastewater as a source.",
        mentor: "Dr. Priya Sen (PhD, Environmental Chemistry)",
        year: "2026",
        link: "",
      },
    ],
    projects: [{ title: "Plastic-free canteen campaign", summary: "Ran a school campaign that cut single-use plastic in the canteen by an estimated 60%.", tech: [], link: "" }],
    links: [],
    isResearcher: true,
    researchProgram: "Buildemics Environmental Science Cohort 2026",
  },
  {
    name: "Kabir Nair",
    slug: "kabir-nair",
    headline: "Grade 12 student studying how sleep affects exam performance in teenagers",
    bio: "Kabir is interested in psychology and statistics. His Buildemics research project surveyed 400 students across three schools and modelled the link between sleep duration and test scores.",
    school: "Chinmaya Vidyalaya",
    grade: "Grade 12",
    location: "Kochi, India",
    skills: ["R", "Statistics", "Survey design", "Regression", "Data visualisation"],
    subjects: ["Psychology", "Statistics", "Neuroscience"],
    research: [
      {
        title: "Sleep duration and academic performance in Indian high schoolers",
        summary: "Survey of 412 students; each extra hour of sleep (up to 8h) was associated with a 3.1 point higher average score, controlling for study time.",
        mentor: "Dr. Kavya Menon (PhD, Cognitive Psychology)",
        year: "2025",
        link: "",
      },
    ],
    projects: [{ title: "Sleep tracker dashboard", summary: "R Shiny dashboard letting classmates log sleep and see anonymised class trends.", tech: ["R", "Shiny"], link: "" }],
    links: [{ label: "Portfolio", url: "https://example.com/" }],
    isResearcher: true,
    researchProgram: "Buildemics Behavioural Science Programme 2025",
  },
  {
    name: "Zara Khan",
    slug: "zara-khan",
    headline: "Grade 11 full-stack developer building tools for school clubs",
    bio: "Zara builds web apps that solve small problems around her school. She runs the coding club and is learning about databases and system design.",
    school: "Bombay Scottish School",
    grade: "Grade 11",
    location: "Mumbai, India",
    skills: ["TypeScript", "React", "Next.js", "PostgreSQL", "Tailwind CSS", "Figma"],
    subjects: ["Computer Science", "Design"],
    research: [],
    projects: [
      { title: "ClubHub", summary: "Next.js app for school clubs to post events, take RSVPs and track attendance; used by 12 clubs.", tech: ["Next.js", "Prisma", "PostgreSQL"], link: "" },
      { title: "Library seat finder", summary: "Real-time seat availability board for the school library using a cheap IR sensor.", tech: ["ESP32", "React"], link: "" },
    ],
    links: [{ label: "GitHub", url: "https://github.com/" }],
  },
  {
    name: "Arjun Reddy",
    slug: "arjun-reddy",
    headline: "Class 10 student building a solar-powered water quality monitor",
    bio: "Arjun likes building hardware that works outdoors. His current project measures pH, turbidity and temperature in a village pond and sends readings over LoRa.",
    school: "Hyderabad Public School",
    grade: "Class 10",
    location: "Hyderabad, India",
    skills: ["Arduino", "C++", "Electronics", "Sensors", "3D printing"],
    subjects: ["Physics", "Engineering", "Environmental Science"],
    research: [],
    projects: [
      { title: "AquaSense", summary: "Solar-powered buoy measuring pH, turbidity and temperature every 15 minutes, with a web dashboard.", tech: ["Arduino", "LoRa", "Solar"], link: "" },
    ],
    links: [],
  },
  {
    name: "Meher Kaur",
    slug: "meher-kaur",
    headline: "Grade 12 student exploring CRISPR basics and gene expression in yeast",
    bio: "Meher wants to study molecular biology. She has completed a wet-lab internship where she learned PCR and gel electrophoresis, and writes a science newsletter for younger students.",
    school: "Sanskriti School",
    grade: "Grade 12",
    location: "New Delhi, India",
    skills: ["PCR", "Gel electrophoresis", "Pipetting", "Literature review", "Science communication"],
    subjects: ["Biology", "Biotechnology", "Genetics"],
    research: [
      {
        title: "Temperature effects on GFP expression in S. cerevisiae",
        summary: "Measured fluorescence of GFP-tagged yeast at 25, 30 and 37°C; expression peaked at 30°C.",
        mentor: "",
        year: "2025",
        link: "",
      },
    ],
    projects: [{ title: "The Petri Dish newsletter", summary: "Monthly biology newsletter for middle schoolers, 300+ subscribers.", tech: [], link: "" }],
    links: [{ label: "Newsletter", url: "https://example.com/" }],
  },
  {
    name: "Vihaan Gupta",
    slug: "vihaan-gupta",
    headline: "Grade 9 student and competitive programmer learning algorithms",
    bio: "Vihaan solves algorithm problems most evenings and has started writing explainers for classmates. He is interested in how maths and code connect.",
    school: "The Shri Ram School",
    grade: "Grade 9",
    location: "Gurugram, India",
    skills: ["C++", "Python", "Algorithms", "Data structures", "Mathematics"],
    subjects: ["Mathematics", "Computer Science"],
    research: [],
    projects: [
      { title: "Algo Notes", summary: "Illustrated explainers on graph algorithms for beginners, published as a static site.", tech: ["Markdown", "Astro"], link: "" },
    ],
    links: [{ label: "Codeforces", url: "https://codeforces.com/" }],
  },
  {
    name: "Sara Thomas",
    slug: "sara-thomas",
    headline: "Grade 11 student analysing air pollution and asthma hospital visits",
    bio: "Sara combines public health and data. She is analysing open air-quality data alongside hospital records to see how PM2.5 spikes relate to asthma visits.",
    school: "Bishop Cotton Girls' School",
    grade: "Grade 11",
    location: "Bengaluru, India",
    skills: ["Python", "Pandas", "Matplotlib", "Statistics", "Public health"],
    subjects: ["Public Health", "Environmental Science", "Statistics"],
    research: [
      {
        title: "PM2.5 spikes and paediatric asthma visits",
        summary: "Ongoing: correlating CPCB air quality data with anonymised hospital visit counts across 2023-2025.",
        mentor: "",
        year: "2026",
        link: "",
      },
    ],
    projects: [],
    links: [],
  },
  {
    name: "Dev Patel",
    slug: "dev-patel",
    headline: "Class 12 student designing a budgeting app for teenagers",
    bio: "Dev is interested in economics and product design. He interviewed 50 classmates about pocket money and built an app around what he learned.",
    school: "Ahmedabad International School",
    grade: "Class 12",
    location: "Ahmedabad, India",
    skills: ["Flutter", "Dart", "Firebase", "User research", "Economics"],
    subjects: ["Economics", "Design", "Computer Science"],
    research: [],
    projects: [
      { title: "PocketWise", summary: "Flutter app for teens to set savings goals and split shared expenses; 200+ installs.", tech: ["Flutter", "Firebase"], link: "" },
    ],
    links: [{ label: "LinkedIn", url: "https://www.linkedin.com/" }],
  },
];

async function main() {
  if (process.env.SKIP_SEED === "1") return console.log("SKIP_SEED=1, not seeding");
  // Remove temporary diagnostic rows written during debugging.
  await prisma.searchExpansion.deleteMany({ where: { query: { startsWith: "__err__" } } });

  const hash = await bcrypt.hash("seed-account-no-login-" + Math.random(), 10);

  for (const [i, s] of students.entries()) {
    const email = `${s.slug}@seed.buildemics.test`;
    const data = {
      ...s,
      skills: s.skills ?? [],
      subjects: s.subjects ?? [],
      research: s.research ?? [],
      projects: s.projects ?? [],
      links: s.links ?? [],
      consent: true,
      consentAt: new Date(),
      published: true,
      publishedAt: new Date(Date.now() - i * 86400000),
      showEmail: false,
    };
    const user = await prisma.user.upsert({ where: { email }, update: {}, create: { email, passwordHash: hash } });
    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: data,
      create: { ...data, userId: user.id },
    });
    await prisma.profile.update({ where: { id: profile.id }, data: { searchText: buildSearchText(profile) } });
  }

  // Reviewer demo account: starts empty and private so the full flow can be tried. Also an admin.
  const demoEmail = "demo@buildemics.test";
  const demo = await prisma.user.upsert({
    where: { email: demoEmail },
    update: { isAdmin: true },
    create: {
      email: demoEmail,
      passwordHash: await bcrypt.hash("demo1234", 10),
      isAdmin: true,
      profile: { create: { slug: "demo-student", skills: [], subjects: [] } },
    },
  });
  console.log(`Seeded ${students.length} students. Demo login: ${demo.email} / demo1234`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
