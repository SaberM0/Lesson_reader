import type { LessonSlide } from '../types/lesson';

export const LESSON_SLIDES: LessonSlide[] = [
  {
    id: 'slide-1',
    slideNumber: 1,
    type: 'cover',
    title: 'Restaurant Complaints',
    sidebarLabel: 'Restaurant Complaints',
    sectionTag: 'Lesson 2',
    level: 'A2 Advanced',
    unit: 'UNIT 4: “COMMON COMPLAINTS”',
    lessonLabel: 'LESSON 2',
    mainTitle: 'Restaurant Complaints',
  },
  {
    id: 'slide-2',
    slideNumber: 2,
    type: 'objectives',
    title: 'Learning Objectives',
    sidebarLabel: 'Learning Objectives',
    sectionTag: 'Overview',
    leadIn: 'By the end of the lesson, students will be able to:',
    objectives: [
      'describe problems with products or services',
      'make complaints politely in shops or restaurants',
      'ask for help or solutions',
      'use customer service vocabulary',
      'role-play customer complaint situations',
    ],
  },
];
