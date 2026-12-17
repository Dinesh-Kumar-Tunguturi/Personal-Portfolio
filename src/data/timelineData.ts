import type { Icon3DName } from '../components/common/Icon3D';

export interface TimelineStat {
  value: string;
  label: string;
}

export interface TimelineMilestone {
  id: string;
  year: number;
  period: string;
  institution: string;
  title: string;
  shortTag: string;
  icon: Icon3DName;
  highlights: string[];
  content: string;
  mediaType: 'bsc' | 'mca';
  image: string;
  stats: [TimelineStat, TimelineStat];
  imageAlt: string;
}

export const TIMELINE_HEADING = 'Education';

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    id: 'bsc-2020',
    year: 2020,
    period: "Jun '20 — Aug '23",
    institution: 'Pratibha Degree & PG College',
    title: 'Bachelor of Science in Science',
    shortTag: 'B.Sc · 85.5%',
    icon: 'book',
    highlights: ['Computer Science', 'Data Analysis', '85.5% Distinction'],
    content:
      "Graduated with an 85.5% score from Pratibha Degree & PG College, building strong foundations in computer science fundamentals, analytical problem solving, and data analysis.",
    mediaType: 'bsc',
    image: '/images/education-bsc.jpg',
    stats: [
      { value: '85.5%', label: 'GRADUATION SCORE' },
      { value: "2020–23", label: "JUN '20 — AUG '23" },
    ],
    imageAlt: 'Bachelor of Science credential visual',
  },
  {
    id: 'mca-2023',
    year: 2023,
    period: "Oct '23 — Sep '25",
    institution: 'Princeton PG College of Information Technology',
    title: 'Master of Computer Applications',
    shortTag: 'MCA · 2023–25',
    icon: 'graduation',
    highlights: ['Software Engineering', 'Cloud Computing', 'System Architecture'],
    content:
      "Completed Master of Computer Applications at Princeton PG College of Information Technology, specializing in advanced software engineering, cloud computing, and scalable application architecture.",
    mediaType: 'mca',
    image: '/images/education-mca.jpg',
    stats: [
      { value: 'MCA', label: 'POSTGRADUATE DEGREE' },
      { value: "2023–25", label: "OCT '23 — SEP '25" },
    ],
    imageAlt: 'Master of Computer Applications credential visual',
  },
];

export const SCRUB_MIN_YEAR = 2020;
export const SCRUB_MAX_YEAR = 2025;
export const SCRUB_YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
