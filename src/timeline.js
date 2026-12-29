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

// Only the stops that tell the story, a line each. The rest is on the resume,
// resume/resume.html; keep the facts in step with it.
const entries = [
  {
    company: 'Stony Brook University',
    role: 'M.S., Electrical Engineering',
    start: '2026-08',
    end: 'present',
    logo: '/logos/sbu.png',
    sketch: 'chip',
    note: 'Coursework in advanced digital system design, deep learning and computer architecture.',
    url: 'https://www.stonybrook.edu/',
    roleUrl:
      'https://www.stonybrook.edu/electrical/academics/graduate/electrical-engineering-ms-phd.html',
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
    company: 'Alfa Insurance',
    role: 'Software Engineer',
    start: '2023-02',
    end: '2025-01',
    logo: '/logos/alfa.png',
    sketch: 'pipeline',
    note: 'Replaced a nightly batch process with a real-time pipeline, cutting data delay from up to a day to near real time.',
    stack: ['Kafka Streams', 'Guidewire', 'Gosu', 'CI/CD'],
    url: 'https://www.alfainsurance.com/',
  },
  {
    company: 'FIS Global',
    role: 'Software Engineer',
    start: '2021-07',
    end: '2022-12',
    logo: '/logos/fis.png',
    sketch: 'api',
    note: 'Built REST APIs serving over a million users on banking platforms.',
    stack: ['Java', 'Spring Boot', 'Angular', 'OAuth/SAML'],
    url: 'https://www.fisglobal.com/',
  },
  {
    company: 'Alabama State University',
    role: 'B.S., Computer Science',
    start: '2018-01',
    end: '2021-05',
    logo: '/logos/asu.png',
    sketch: 'tree',
    note: 'Also analyzed three decades of air quality data, and presented the findings as a conference poster.',
    href: '/ASU_Poster_presentation.pdf',
    hrefLabel: 'Conference poster',
    url: 'https://www.alasu.edu/',
    roleUrl:
      'https://www.alasu.edu/academics/programs-majors/programs/BS-Computer-Science.php',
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
