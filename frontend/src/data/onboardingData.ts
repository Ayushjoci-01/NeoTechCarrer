import type { AppLanguage, PayPeriod } from "../types";

export const JOB_TYPE_OPTIONS: { id: string; en: string; hi: string }[] = [
  { id: "freelance", en: "Freelance", hi: "फ्रीलांस (Freelance)" },
  { id: "permanent", en: "Permanent", hi: "स्थायी (Permanent)" },
  { id: "part-time", en: "Part-time", hi: "पार्ट-टाइम (Part-time)" },
  { id: "volunteer", en: "Volunteer", hi: "स्वयंसेवक (Volunteer)" },
  { id: "full-time", en: "Full-time", hi: "फुल-टाइम (Full-time)" },
  { id: "contractual", en: "Contractual / Temporary", hi: "कॉन्ट्रैक्ट / अस्थायी" },
  { id: "fresher", en: "Fresher", hi: "फ्रेशर (Fresher)" },
  { id: "internship", en: "Internship", hi: "इंटर्नशिप (Internship)" },
];

export const ALL_JOB_TITLES: string[] = [
  // Software & Engineering
  "Frontend Developer",
  "Backend Developer",
  "Full-Stack Developer",
  "React Developer",
  "Node.js Developer",
  "Mobile App Developer",
  "Software Engineer",
  "DevOps / Cloud Engineer",
  "Cybersecurity Analyst",
  "QA / Test Engineer",
  // AI & Data
  "AI / ML Engineer",
  "Data Scientist",
  "Data Analyst",
  "Business Intelligence Analyst",
  // Design & Creative
  "UI/UX Designer",
  "Product Designer",
  "Graphic Designer",
  "Motion / Video Editor",
  "Content Writer",
  // Business, Marketing & Sales
  "Digital Marketing Specialist",
  "SEO Specialist",
  "Social Media Manager",
  "Product Manager",
  "Project Manager",
  "Business Development Executive",
  "Sales Executive",
  "Customer Support Specialist",
  // Operations, Finance & HR
  "HR Recruiter / Executive",
  "Finance & Accounts Executive",
  "Operations Manager",
  "Data Entry / Back Office",
  "Intern / Trainee",
];

export const ALL_SKILLS: string[] = [
  "HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Node.js",
  "Express", "Python", "Java", "C++", "SQL", "PostgreSQL", "MongoDB",
  "Firebase", "Supabase", "AWS", "Docker", "Kubernetes", "Git",
  "Tailwind CSS", "Figma", "UI/UX Design", "Adobe Photoshop", "Canva",
  "Machine Learning", "Data Analysis", "Excel", "Power BI", "Tableau",
  "SEO", "Google Ads", "Content Writing", "Social Media Marketing",
  "Sales", "Customer Support", "Communication", "Team Leadership",
  "Project Management", "Accounting", "Tally", "HR Operations",
];

export const INDIAN_STATES: string[] = [
  "All India",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export const PAY_PERIOD_OPTIONS: { id: PayPeriod; en: string; hi: string }[] = [
  { id: "per_hour", en: "Per Hour", hi: "प्रति घंटा" },
  { id: "per_month", en: "Per Month", hi: "प्रति माह" },
  { id: "per_year", en: "Per Year", hi: "प्रति वर्ष" },
];

export const QUALIFICATION_OPTIONS: { id: string; en: string; hi: string; domainHint: string }[] = [
  { id: "B.Tech / B.E.", en: "B.Tech / B.E. (Engineering)", hi: "बी.टेक / बी.ई. (इंजीनियरिंग)", domainHint: "Software, AI, Cloud, Engineering" },
  { id: "BCA / B.Sc IT", en: "BCA / B.Sc IT", hi: "बीसीए / बी.एससी आईटी", domainHint: "Web, App, QA, Support, IT" },
  { id: "BBA", en: "BBA (Business Admin)", hi: "बीबीए (बिज़नेस)", domainHint: "Business, Marketing, Sales, Operations" },
  { id: "B.Com", en: "B.Com (Commerce)", hi: "बी.कॉम (कॉमर्स)", domainHint: "Finance, Accounts, Tally, Operations" },
  { id: "MBA", en: "MBA (Management)", hi: "एमबीए (मैनेजमेंट)", domainHint: "Product Manager, Operations, Strategy, HR" },
  { id: "M.Tech / MCA", en: "M.Tech / MCA", hi: "एम.टेक / एमसीए", domainHint: "Senior Engineering, AI/ML, Data Science" },
  { id: "Diploma", en: "Diploma / ITI", hi: "डिप्लोमा / आईटीआई", domainHint: "Technical, Field, Design, Support" },
  { id: "10th / 12th", en: "10th / 12th Pass", hi: "10वीं / 12वीं पास", domainHint: "Data Entry, Support, Internships" },
  { id: "Government Job", en: "Government Job (SSC / UPSC / State)", hi: "सरकारी नौकरी (SSC / UPSC / राज्य)", domainHint: "Central & State Government Exams" },
  { id: "Any Graduate", en: "Any Graduate", hi: "कोई भी ग्रेजुएट", domainHint: "All Domains" },
];

export const ONBOARDING_COPY: Record<
  AppLanguage,
  {
    stepOf: string;
    greetingBadge: string;
    greetingTitle: string;
    greetingSub: string;
    chooseLangLabel: string;
    langEnglish: string;
    langHindi: string;
    prefBanner: string;
    locationTitle: string;
    locationSub: string;
    cityLabel: string;
    cityPlaceholder: string;
    postcodeLabel: string;
    postcodePlaceholder: string;
    salaryTitle: string;
    salarySub: string;
    minSalaryLabel: string;
    minSalaryPlaceholder: string;
    payPeriodLabel: string;
    jobTypeTitle: string;
    jobTypeSub: string;
    jobTitleTitle: string;
    jobTitleSub: string;
    searchTitlePlaceholder: string;
    customTitlePlaceholder: string;
    addBtn: string;
    skillsProfileTitle: string;
    skillsProfileSub: string;
    skillsLabel: string;
    customSkillPlaceholder: string;
    profileSectionLabel: string;
    fullNameLabel: string;
    phoneLabel: string;
    headlineLabel: string;
    headlinePlaceholder: string;
    expLabel: string;
    qualificationLabel: string;
    educationLabel: string;
    educationPlaceholder: string;
    portfolioLabel: string;
    bioLabel: string;
    bioPlaceholder: string;
    backBtn: string;
    nextBtn: string;
    finishBtn: string;
    savingBtn: string;
    skipBtn: string;
    errLocation: string;
    errSalary: string;
    errJobType: string;
    errJobTitle: string;
    errSkillsProfile: string;
  }
> = {
  en: {
    stepOf: "Step",
    greetingBadge: "Welcome to NeoTech Career Opportunities",
    greetingTitle: "Hello! Let’s personalize your job journey.",
    greetingSub:
      "Choose your preferred language first, then let us make sure your preferences and profile are up-to-date.",
    chooseLangLabel: "Choose your language",
    langEnglish: "English",
    langHindi: "हिन्दी (Hindi)",
    prefBanner: "Let us make sure your preferences are up-to-date",
    locationTitle: "Where are you located?",
    locationSub: "We use your city and postcode to match nearby and remote opportunities.",
    cityLabel: "City *",
    cityPlaceholder: "e.g. Bengaluru, Mumbai, Delhi",
    postcodeLabel: "Postcode / PIN Code *",
    postcodePlaceholder: "e.g. 560001",
    salaryTitle: "Minimum base salary & pay period",
    salarySub: "Set the minimum compensation you are looking for.",
    minSalaryLabel: "Minimum Base Salary (₹) *",
    minSalaryPlaceholder: "e.g. 30000 or 600000",
    payPeriodLabel: "Pay Period *",
    jobTypeTitle: "What type of job are you interested in?",
    jobTypeSub: "Select one or more job types that fit you best.",
    jobTitleTitle: "Which job titles match your goal?",
    jobTitleSub: "Pick from all job titles below or add your own.",
    searchTitlePlaceholder: "Search job titles…",
    customTitlePlaceholder: "Add custom job title…",
    addBtn: "Add",
    skillsProfileTitle: "Skills & Profile Setup",
    skillsProfileSub: "Add your required skills and complete your job seeker profile.",
    skillsLabel: "Your Skills * (select or add)",
    customSkillPlaceholder: "Add a custom skill…",
    profileSectionLabel: "Profile Details",
    fullNameLabel: "Full Name *",
    phoneLabel: "Phone Number *",
    headlineLabel: "Professional Headline *",
    headlinePlaceholder: "e.g. React Developer · 2 yrs experience",
    expLabel: "Years of Experience",
    qualificationLabel: "Qualification / Degree *",
    educationLabel: "College / Specialization",
    educationPlaceholder: "e.g. B.Tech CSE / B.Com / MBA",
    portfolioLabel: "Portfolio / LinkedIn / Resume Link",
    bioLabel: "Short Bio",
    bioPlaceholder: "Tell recruiters about your strengths and what you want to build…",
    backBtn: "Back",
    nextBtn: "Continue",
    finishBtn: "Save & Find Jobs",
    savingBtn: "Saving…",
    skipBtn: "Skip for now",
    errLocation: "Please enter both your city and postcode.",
    errSalary: "Please enter your minimum base salary.",
    errJobType: "Please select at least one job type.",
    errJobTitle: "Please select or add at least one job title.",
    errSkillsProfile: "Please enter your full name, phone, and headline.",
  },
  hi: {
    stepOf: "चरण",
    greetingBadge: "NeoTech Career Opportunities में आपका स्वागत है",
    greetingTitle: "नमस्ते! आइए आपकी जॉब खोज को बेहतर बनाएं।",
    greetingSub:
      "पहले अपनी पसंदीदा भाषा चुनें, फिर अपनी प्राथमिकताएं और प्रोफ़ाइल अपडेट करें।",
    chooseLangLabel: "अपनी भाषा चुनें",
    langEnglish: "English",
    langHindi: "हिन्दी (Hindi)",
    prefBanner: "आइए सुनिश्चित करें कि आपकी प्राथमिकताएं अप-टू-डेट हैं",
    locationTitle: "आप कहाँ स्थित हैं?",
    locationSub: "आपके शहर और पिनकोड के आधार पर सही नौकरियां दिखाई जाएंगी।",
    cityLabel: "शहर (City) *",
    cityPlaceholder: "जैसे: दिल्ली, मुंबई, बेंगलुरु",
    postcodeLabel: "पिनकोड / पोस्टकोड *",
    postcodePlaceholder: "जैसे: 110001",
    salaryTitle: "न्यूनतम सैलरी और भुगतान अवधि",
    salarySub: "अपनी अपेक्षित न्यूनतम सैलरी चुनें।",
    minSalaryLabel: "न्यूनतम सैलरी (₹) *",
    minSalaryPlaceholder: "जैसे: 30000 या 600000",
    payPeriodLabel: "भुगतान अवधि *",
    jobTypeTitle: "आप किस प्रकार की नौकरी में रुचि रखते हैं?",
    jobTypeSub: "एक या अधिक विकल्प चुनें।",
    jobTitleTitle: "आप किस जॉब टाइटल की तलाश में हैं?",
    jobTitleSub: "नीचे दिए गए सभी जॉब टाइटल में से चुनें या अपना जोड़ें।",
    searchTitlePlaceholder: "जॉब टाइटल खोजें…",
    customTitlePlaceholder: "नया जॉब टाइटल जोड़ें…",
    addBtn: "जोड़ें",
    skillsProfileTitle: "स्किल्स और प्रोफ़ाइल सेटअप",
    skillsProfileSub: "अपनी ज़रूरी स्किल्स चुनें और जॉब सीकर प्रोफ़ाइल पूरी करें।",
    skillsLabel: "आपकी स्किल्स * (चुनें या जोड़ें)",
    customSkillPlaceholder: "नई स्किल जोड़ें…",
    profileSectionLabel: "प्रोफ़ाइल जानकारी",
    fullNameLabel: "पूरा नाम *",
    phoneLabel: "फ़ोन नंबर *",
    headlineLabel: "प्रोफेशनल हेडलाइन *",
    headlinePlaceholder: "जैसे: React Developer · 2 साल का अनुभव",
    expLabel: "अनुभव (वर्षों में)",
    qualificationLabel: "योग्यता / डिग्री *",
    educationLabel: "कॉलेज / विशेषज्ञता",
    educationPlaceholder: "जैसे: B.Tech / B.Com / MBA",
    portfolioLabel: "पोर्टफोलियो / LinkedIn / रिज्यूमे लिंक",
    bioLabel: "संक्षिप्त परिचय (Bio)",
    bioPlaceholder: "अपनी मुख्य खूबियों और लक्ष्यों के बारे में लिखें…",
    backBtn: "पीछे",
    nextBtn: "आगे बढ़ें",
    finishBtn: "सेव करें और जॉब खोजें",
    savingBtn: "सेव हो रहा है…",
    skipBtn: "अभी छोड़ें",
    errLocation: "कृपया अपना शहर और पिनकोड दोनों दर्ज करें।",
    errSalary: "कृपया अपनी न्यूनतम सैलरी दर्ज करें।",
    errJobType: "कृपया कम से कम एक जॉब प्रकार चुनें।",
    errJobTitle: "कृपया कम से कम एक जॉब टाइटल चुनें या जोड़ें।",
    errSkillsProfile: "कृपया पूरा नाम, फ़ोन नंबर और हेडलाइन भरें।",
  },
};
