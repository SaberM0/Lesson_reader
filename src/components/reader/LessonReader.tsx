import { useEffect, useRef, useState } from 'react';
import { LESSON_META } from '../../data/lesson';
import { LESSON_SLIDES } from '../../data/slides';
import { useFullscreen } from '../../hooks/useFullscreen';
import { useLessonNavigation } from '../../hooks/useLessonNavigation';
import { useLessonProgress } from '../../hooks/useLessonProgress';
import { LessonHeader } from './LessonHeader';
import { ProgressBar } from './ProgressBar';
import { SlideRenderer } from './SlideRenderer';
import { SlideSidebar } from './SlideSidebar';
import './reader.css';

export function LessonReader() {
  const readerRef = useRef<HTMLDivElement>(null);
  const stageScrollRef = useRef<HTMLDivElement>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const {
    currentSlideIndex,
    visitedSlideIds,
    completedActivityIds,
    progressPercentage,
    setCurrentSlideIndex,
    markActivityCompleted,
    resetProgress,
  } = useLessonProgress(LESSON_META.id, LESSON_SLIDES);

  const { canGoPrev, canGoNext, goToSlide, prevSlide, nextSlide } = useLessonNavigation({
    totalSlides: LESSON_SLIDES.length,
    currentIndex: currentSlideIndex,
    onIndexChange: setCurrentSlideIndex,
  });

  const {
    isFullscreen,
    isSupported: isFullscreenSupported,
    toggleFullscreen,
  } = useFullscreen(readerRef);

  const activeSlide = LESSON_SLIDES[currentSlideIndex];
  const totalInteractiveCount = LESSON_SLIDES.filter((s) => s.isInteractive).length;

  useEffect(() => {
    stageScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentSlideIndex]);

  return (
    <div ref={readerRef} className="bec-app-shell">
      <LessonHeader
        brandName={LESSON_META.brandName}
        lessonTitle={LESSON_META.lessonTitle}
        currentSlide={activeSlide.slideNumber}
        totalSlides={LESSON_SLIDES.length}
        canGoPrev={canGoPrev}
        canGoNext={canGoNext}
        onPrev={prevSlide}
        onNext={nextSlide}
        isFullscreen={isFullscreen}
        isFullscreenSupported={isFullscreenSupported}
        onToggleFullscreen={toggleFullscreen}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      <div className="bec-workspace">
        <main className="bec-main">
          <div className="bec-lesson-heading">
            <div>
              <nav className="bec-breadcrumb" aria-label="Breadcrumb">
                {LESSON_META.breadcrumb.map((crumb, idx) => (
                  <span key={crumb} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                    {idx > 0 && (
                      <span className="bec-breadcrumb__sep" aria-hidden="true">
                        ›
                      </span>
                    )}
                    <span>{crumb}</span>
                  </span>
                ))}
              </nav>
              <h1 className="bec-lesson-h1">
                {LESSON_META.lessonTitle} — {activeSlide.sidebarLabel}
              </h1>
            </div>
            <div className="bec-heading-meta">
              <span className="bec-heading-pct">{progressPercentage}% Complete</span>
            </div>
          </div>

          <ProgressBar
            percentage={progressPercentage}
            currentSlide={activeSlide.slideNumber}
            totalSlides={LESSON_SLIDES.length}
          />

          <div ref={stageScrollRef} className="bec-stage-scroll">
            <article
              className="bec-slide-frame"
              aria-label={`Slide ${activeSlide.slideNumber}: ${activeSlide.title}`}
            >
              <div className="bec-slide-frame__accent" aria-hidden="true" />
              <div key={activeSlide.id} className="bec-slide-frame__body">
                <SlideRenderer
                  lessonId={LESSON_META.id}
                  slide={activeSlide}
                  totalSlides={LESSON_SLIDES.length}
                  visitedCount={visitedSlideIds.length}
                  completedActivitiesCount={completedActivityIds.length}
                  totalInteractiveCount={totalInteractiveCount}
                  onStartLesson={nextSlide}
                  onActivityComplete={markActivityCompleted}
                />
              </div>
            </article>

            <footer className="bec-stage-footer">
              <span>
                {LESSON_META.level} • {LESSON_META.unit}
              </span>
              <div className="bec-keyboard-hint">
                <span>Navigate:</span>
                <kbd className="bec-kbd">←</kbd>
                <kbd className="bec-kbd">→</kbd>
                {isFullscreen && (
                  <>
                    <span>Exit fullscreen:</span>
                    <kbd className="bec-kbd">Esc</kbd>
                  </>
                )}
              </div>
            </footer>
          </div>
        </main>

        <SlideSidebar
          level={LESSON_META.level}
          slides={LESSON_SLIDES}
          currentIndex={currentSlideIndex}
          visitedSlideIds={visitedSlideIds}
          completedActivityIds={completedActivityIds}
          progressPercentage={progressPercentage}
          isOpen={isSidebarOpen}
          onSelectSlide={goToSlide}
          onClose={() => setIsSidebarOpen(false)}
          onResetProgress={resetProgress}
        />
      </div>
    </div>
  );
}
