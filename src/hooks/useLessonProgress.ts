import { useCallback, useEffect, useState } from 'react';
import type { LessonSlide } from '../types/lesson';
import { loadLessonState, saveLessonState } from '../utils/progress';

export function useLessonProgress(lessonId: string, slides: LessonSlide[]) {
  const [state, setState] = useState(() => {
    const loaded = loadLessonState(lessonId);
    const clampedIndex = Math.max(0, Math.min(slides.length - 1, loaded.currentSlideIndex));
    const initialSlideId = slides[clampedIndex]?.id;
    const visited = new Set(loaded.visitedSlideIds);
    if (initialSlideId) visited.add(initialSlideId);
    return {
      currentSlideIndex: clampedIndex,
      visitedSlideIds: Array.from(visited),
      completedActivityIds: loaded.completedActivityIds,
    };
  });

  useEffect(() => {
    saveLessonState(lessonId, state);
  }, [lessonId, state]);

  const setCurrentSlideIndex = useCallback(
    (nextIndex: number) => {
      setState((prev) => {
        const slideId = slides[nextIndex]?.id;
        const visited = new Set(prev.visitedSlideIds);
        if (slideId) visited.add(slideId);
        return {
          ...prev,
          currentSlideIndex: nextIndex,
          visitedSlideIds: Array.from(visited),
        };
      });
    },
    [slides]
  );

  const markActivityCompleted = useCallback((slideId: string) => {
    setState((prev) => {
      if (prev.completedActivityIds.includes(slideId)) return prev;
      return {
        ...prev,
        completedActivityIds: [...prev.completedActivityIds, slideId],
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    const firstId = slides[0]?.id;
    setState({
      currentSlideIndex: 0,
      visitedSlideIds: firstId ? [firstId] : [],
      completedActivityIds: [],
    });
  }, [slides]);

  const progressPercentage = Math.round(
    ((state.currentSlideIndex + 1) / Math.max(1, slides.length)) * 100
  );

  return {
    currentSlideIndex: state.currentSlideIndex,
    visitedSlideIds: state.visitedSlideIds,
    completedActivityIds: state.completedActivityIds,
    progressPercentage,
    setCurrentSlideIndex,
    markActivityCompleted,
    resetProgress,
  };
}
