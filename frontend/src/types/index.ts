export type UUID = string;

export interface User {
  id: UUID;
  email: string;
  fullName: string;
  role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
  credits: number;
}

export interface Video {
  id: UUID;
  uploaderId: UUID;
  title: string;
  youtubeId: string;
}

export interface Lesson {
  id: UUID;
  sectionId: UUID;
  videoId?: UUID;
  title: string;
  order: number;
  video?: Video;
}

export interface Section {
  id: UUID;
  courseId: UUID;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Review {
  id: UUID;
  courseId: UUID;
  studentId: UUID;
  rating: number;
  comment: string;
}

export interface Course {
  course_id: UUID;
  instructor_id: UUID;
  title: string;
  description: string;
  price: number;
  status: "DRAFT" | "PUBLISHED";
  thumbnail_url: string;
  instructor?: { id: string; fullName: string; email: string };
  sections?: Section[];
  reviews?: Review[];
  questions?: Question[];
}

export interface Enrollment {
  id: UUID;
  studentId: UUID;
  courseId: UUID;
  progressPercent: number;
  enrolledAt: string;
  course?: Course;
}

export interface LessonProgress {
  id: UUID;
  enrollmentId: UUID;
  lessonId: UUID;
  isCompleted: boolean;
  watchTimeSeconds: number;
}

export interface Answer {
  id: UUID;
  questionId: UUID;
  userId: UUID;
  body: string;
  createdAt: string;
  user?: { fullName: string; role: string };
}

export interface Question {
  id: UUID;
  courseId: UUID;
  studentId: UUID;
  title: string;
  body: string;
  createdAt: string;
  student?: { fullName: string };
  answers?: Answer[];
}
