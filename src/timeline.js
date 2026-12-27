const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function label(value) {
  if (value === 'present') return 'Present'
  const [year, month] = value.split('-')
  return `${MONTHS[Number(month) - 1]} ${year}`
}

// `details` use the wording of resume/resume.html; keep the two in step.
const entries = [
  {
    company: 'Stony Brook University',
    role: 'M.S., Electrical Engineering',
    start: '2026-08',
    end: 'present',
    logo: '/logos/sbu.png',
    sketch: 'chip',
    url: 'https://www.stonybrook.edu/',
    roleUrl:
      'https://www.stonybrook.edu/electrical/academics/graduate/electrical-engineering-ms-phd.html',
    details: [
      'Relevant coursework: Advanced Digital System Design and Generation, Deep Learning Algorithms and Software, Computer Architecture (Spring 2027).',
    ],
  },
  {
    company: 'Career break',
    role: 'Trekking and exploring',
    start: '2025-01',
    end: '2026-08',
    logo: '/logos/trek.svg',
    note: 'Took time between work and graduate school to hike and travel.',
    href: '/photos/langtang-and-gosaikunda',
    album: 'langtang-and-gosaikunda',
    photos: ['/photos/trek4.jpg', '/photos/trek7.jpg', '/photos/trek8.jpg'],
    hrefLabel: 'Photography',
    hideWhen: true,
  },
  {
    company: 'Outlier AI',
    role: 'AI Coding Evaluator (RLHF), Part-time',
    start: '2023-09',
    end: '2025-01',
    logo: '/logos/outlier.svg',
    sketch: 'review',
    note: 'Scored and corrected model-written code in Python, SQL, JavaScript and Java against accuracy criteria.',
    stack: ['RLHF', 'Model evaluation'],
    url: 'https://outlier.ai/',
  },
  {
    company: 'Alfa Insurance',
    role: 'Software Engineer',
    start: '2023-02',
    end: '2025-01',
    logo: '/logos/alfa.png',
    sketch: 'pipeline',
    note: 'Replaced a nightly batch process with a real-time streaming pipeline.',
    details: [
      'Replaced a nightly batch process with a real-time Kafka Streams pipeline on a team of 3 engineers, cutting data delay from up to a day to near real time for 1,000 to 5,000 events per day.',
      'Developed features in Gosu, a Java-like JVM language, on Guidewire, a monolithic insurance platform.',
    ],
    stack: ['Kafka Streams', 'Guidewire', 'Gosu', 'CI/CD'],
    url: 'https://www.alfainsurance.com/',
  },
  {
    company: 'Microsoft TEALS',
    role: 'Volunteer Teacher',
    start: '2022-08',
    end: '2023-02',
    logo: '/logos/teals.svg',
    sketch: 'blocks',
    note: 'Taught intro computer science to 70+ high school students through project-based learning.',
    stack: ['Python', 'Snap'],
    url: 'https://www.microsoft.com/en-us/teals',
  },
  {
    company: 'FIS Global',
    role: 'Software Engineer',
    start: '2021-07',
    end: '2022-12',
    logo: '/logos/fis.png',
    sketch: 'api',
    note: 'Built REST APIs serving over a million users on banking platforms.',
    details: [
      'Built REST APIs using Spring Boot and Angular, serving over 1 million users.',
      'Implemented OAuth and SAML security protocols for banking platforms, ensuring OWASP compliance.',
      'Created 2 Spring Boot microservices on a team of 3 engineers, including one for peer-to-peer (P2P) payments that authenticated and authorized users before calling C# payment APIs.',
    ],
    stack: ['Java', 'Spring Boot', 'Angular', 'OAuth/SAML'],
    url: 'https://www.fisglobal.com/',
  },
  {
    company: 'HCLTech',
    role: 'Software Engineer Intern',
    start: '2021-01',
    end: '2021-05',
    logo: '/logos/hcltech.jpg',
    sketch: 'bytes',
    note: 'Built an internal tool that automated IBM mainframe EBCDIC-to-ASCII file conversion.',
    details: [
      'Developed an internal tool to automate conversion of IBM mainframe EBCDIC-encoded files to ASCII format.',
      "Built and documented the team's first microservice, a Spring Boot REST API with an Angular user interface.",
    ],
    stack: ['Spring Boot', 'Angular', 'REST APIs'],
    url: 'https://www.hcltech.com/',
  },
  {
    company: 'Levi Watkins Learning Center',
    role: 'Student Assistant (Information Technology)',
    start: '2020-08',
    end: '2021-05',
    logo: '/logos/asu.png',
    sketch: 'lab',
    note: 'Troubleshot hardware, software, and network issues in a busy academic computer lab.',
    stack: ['Hardware', 'Software', 'Networking'],
    url: 'https://www.lib.alasu.edu/',
  },
  {
    company: 'Alabama State University',
    role: 'Student Research Assistant',
    start: '2019-10',
    end: '2021-05',
    logo: '/logos/asu.png',
    sketch: 'chart',
    note: 'Analyzed three decades of AQI data for trends, and presented the findings as a conference poster.',
    details: [
      'Analyzed three decades of spatio-temporal Air Quality Index (AQI) data using machine learning algorithms to identify trends and patterns, building visualizations in Tableau and R.',
      'Presented findings as a poster presentation at a university conference, fielding questions from attendees.',
    ],
    stack: ['Machine learning', 'Tableau', 'R'],
    url: 'https://www.alasu.edu/',
    roleUrl:
      'https://www.alasu.edu/_qa/minority-science-and-engineering-improvement-program-mseip.php',
    href: '/ASU_Poster_presentation.pdf',
    hrefLabel: 'Conference poster',
  },
  {
    company: 'Alabama State University',
    role: 'B.S., Computer Science',
    start: '2018-01',
    end: '2021-05',
    logo: '/logos/asu.png',
    sketch: 'tree',
    url: 'https://www.alasu.edu/',
    roleUrl:
      'https://www.alasu.edu/academics/programs-majors/programs/BS-Computer-Science.php',
    details: [
      'Relevant coursework: Data Structures and Algorithms (C++), Operating Systems, Machine Learning.',
    ],
  },
]

export const timeline = entries
  .slice()
  .sort((a, b) => b.start.localeCompare(a.start) || b.end.localeCompare(a.end))
  .map((entry) => ({
    ...entry,
    startLabel: label(entry.start),
    endLabel: label(entry.end),
  }))
