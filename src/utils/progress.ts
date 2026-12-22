const STORAGE_PREFIX = 'bec_lesson_reader_v1';

export interface PersistedLessonState {
  currentSlideIndex: number;
  visitedSlideIds: string[];
  completedActivityIds: string[];
}

export function getStorageKey(lessonId: string, suffix = 'progress'): string {
  return `${STORAGE_PREFIX}:${lessonId}:${suffix}`;
}

export function loadLessonState(lessonId: string): PersistedLessonState {
  try {
    const raw = localStorage.getItem(getStorageKey(lessonId));
    if (!raw) {
      return {
        currentSlideIndex: 0,
        visitedSlideIds: [],
        completedActivityIds: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedLessonState>;
    return {
      currentSlideIndex:
        typeof parsed.currentSlideIndex === 'number' && parsed.currentSlideIndex >= 0
          ? parsed.currentSlideIndex
          : 0,
      visitedSlideIds: Array.isArray(parsed.visitedSlideIds) ? parsed.visitedSlideIds : [],
      completedActivityIds: Array.isArray(parsed.completedActivityIds)
        ? parsed.completedActivityIds
        : [],
    };
  } catch {
    return {
      currentSlideIndex: 0,
      visitedSlideIds: [],
      completedActivityIds: [],
    };
  }
}

export function saveLessonState(lessonId: string, state: PersistedLessonState): void {
  try {
    localStorage.setItem(getStorageKey(lessonId), JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadActivityValue<T>(lessonId: string, key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(getStorageKey(lessonId, `activity:${key}`));
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveActivityValue<T>(lessonId: string, key: string, value: T): void {
  try {
    localStorage.setItem(getStorageKey(lessonId, `activity:${key}`), JSON.stringify(value));
  } catch {
    // Ignore storage errors gracefully
  }
}
