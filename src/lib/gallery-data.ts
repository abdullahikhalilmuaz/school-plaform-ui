export type GalleryCategory = "awards" | "science" | "campus";

export interface GalleryItem {
  src: string;
  title: string;
  description: string;
  category: GalleryCategory;
  alt: string;
  width?: number;
  height?: number;
}

export const galleryCategories: {
  id: GalleryCategory | "all";
  label: string;
}[] = [
  { id: "all", label: "All photos" },
  { id: "awards", label: "Awards & Excellence" },
  { id: "science", label: "Science & Learning" },
  { id: "campus", label: "Campus & Community" },
];

const items: GalleryItem[] = [
  {
    src: "/gallery/great-achievers-28.webp",
    title: "Award of Excellence Presentation",
    description:
      "Celebrating pupils and students for outstanding academic achievement.",
    category: "awards",
    alt: "Student receiving an Award of Excellence certificate at Great Achievers International Schools",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-29.webp",
    title: "Award of Excellence Presentation",
    description:
      "Recognising dedication and excellence during our school awards ceremony.",
    category: "awards",
    alt: "Student receiving an Award of Excellence certificate with a parent",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-30.webp",
    title: "Mathematics Day Award",
    description: "Marking academic excellence and commitment to mathematics.",
    category: "awards",
    alt: "Student receiving an Award of Excellence at the Mathematics Day event",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-31.webp",
    title: "Junior Secondary Award of Excellence",
    description:
      "Recognising outstanding performance in Junior Secondary School.",
    category: "awards",
    alt: "Junior Secondary student receiving an Award of Excellence certificate",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-32.webp",
    title: "Science Laboratory Session",
    description:
      "Hands-on practical learning with microscopes and laboratory equipment.",
    category: "science",
    alt: "Student in a white lab coat working with a microscope in the school science laboratory",
    width: 720,
    height: 1280,
  },
  {
    src: "/gallery/great-achievers-33.webp",
    title: "Award of Excellence Presentation",
    description:
      "Celebrating our young achievers and their dedication to learning.",
    category: "awards",
    alt: "Primary pupil receiving an Award of Excellence certificate",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-34.webp",
    title: "Award of Excellence Presentation",
    description: "Recognising consistent effort and outstanding performance.",
    category: "awards",
    alt: "Student receiving an Award of Excellence certificate",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-35.webp",
    title: "Staff & Community Gathering",
    description: "Teachers and staff during a school community event.",
    category: "campus",
    alt: "Teacher at a Great Achievers school event",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-36.webp",
    title: "Award of Excellence Presentation",
    description: "Honouring academic commitment and student excellence.",
    category: "awards",
    alt: "Student receiving an Award of Excellence certificate at Great Achievers",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-37.webp",
    title: "Mathematics Day — Primary Award",
    description:
      "Primary pupil recognised for effort and achievement in mathematics.",
    category: "awards",
    alt: "Primary pupil receiving an Award of Excellence certificate at Mathematics Day",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-38.webp",
    title: "Mathematics Day — Early Years Award",
    description: "Young pupil receiving an award alongside a parent.",
    category: "awards",
    alt: "Young pupil holding an Award of Excellence certificate with a parent",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-39.webp",
    title: "Mathematics Day — Outstanding Performance",
    description: "Recognising exceptional performance in mathematics.",
    category: "awards",
    alt: "Student receiving an Award of Excellence certificate for mathematics",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-40.webp",
    title: "Classroom Recognition",
    description: "Teacher presenting a certificate to a primary pupil.",
    category: "campus",
    alt: "Teacher presenting a certificate to a primary pupil at school",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-41.webp",
    title: "Senior Secondary Award Presentation",
    description: "Student receiving an award certificate alongside a guardian.",
    category: "awards",
    alt: "Student receiving an award certificate alongside a parent or guardian",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-42.webp",
    title: "Mathematics Day — Award of Excellence",
    description: "Primary pupil recognised for mathematics achievement.",
    category: "awards",
    alt: "Primary pupil receiving an Award of Excellence certificate from a teacher",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-43.webp",
    title: "Award of Excellence Ceremony",
    description: "Student and parent celebrating academic achievement.",
    category: "awards",
    alt: "Student and parent at an Award of Excellence ceremony",
    width: 800,
    height: 1000,
  },
  {
    src: "/gallery/great-achievers-44.webp",
    title: "Mathematics Day — Award of Excellence",
    description: "Student recognised for outstanding mathematics performance.",
    category: "awards",
    alt: "Student receiving an Award of Excellence certificate with a family member",
    width: 800,
    height: 1000,
  },
];

// Remaining photos (45–53) — update when you send the next batch.
const remaining: GalleryItem[] = Array.from({ length: 9 }, (_, i) => {
  const num = 45 + i;
  return {
    src: `/gallery/great-achievers-${num}.webp`,
    title: "School Life at Great Achievers",
    description: "Moments from learning, awards and campus activities.",
    category: "campus",
    alt: `Great Achievers International Schools campus life photograph ${num}`,
    width: 800,
    height: 1000,
  };
});

export const galleryItems: GalleryItem[] = [...items, ...remaining];
