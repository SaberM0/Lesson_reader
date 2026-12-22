import { Check, RotateCcw, X } from 'lucide-react';
import type { LessonSlide } from '../../types/lesson';
import { Button } from '../ui/Button';

interface SlideSidebarProps {
  level: string;
  slides: LessonSlide[];
  currentIndex: number;
  visitedSlideIds: string[];
  completedActivityIds: string[];
  progressPercentage: number;
  isOpen: boolean;
  onSelectSlide: (index: number) => void;
  onClose: () => void;
  onResetProgress: () => void;
}

export function SlideSidebar({
  level,
  slides,
  currentIndex,
  visitedSlideIds,
  completedActivityIds,
  progressPercentage,
  isOpen,
  onSelectSlide,
  onClose,
  onResetProgress,
}: SlideSidebarProps) {
  const interactiveCount = slides.filter((s) => s.isInteractive).length;
  const completedCount = completedActivityIds.length;

  return (
    <>
      {isOpen && (
        <div
          className="bec-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        id="slide-navigation-drawer"
        className={`bec-sidebar ${isOpen ? 'bec-sidebar--open' : ''}`}
        aria-label="Lesson slide index"
      >
        <div className="bec-sidebar__header">
          <div>
            <span className="bec-sidebar__level">{level}</span>
            <h2 className="bec-sidebar__title">Slide Navigation</h2>
          </div>
          <button
            type="button"
            className="bec-sidebar__close"
            onClick={onClose}
            aria-label="Close slide navigation"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="bec-sidebar__stats">
          <div className="bec-sidebar__stat">
            <span>Progress</span>
            <strong>{progressPercentage}%</strong>
          </div>
          <div className="bec-sidebar__stat">
            <span>Activities</span>
            <strong>
              {completedCount}/{interactiveCount}
            </strong>
          </div>
        </div>

        <ol className="bec-sidebar__list">
          {slides.map((slide, index) => {
            const isActive = index === currentIndex;
            const isVisited = visitedSlideIds.includes(slide.id);
            const isCompleted = completedActivityIds.includes(slide.id);
            const paddedNumber = String(slide.slideNumber).padStart(2, '0');

            return (
              <li key={slide.id}>
                <button
                  type="button"
                  className={`bec-sidebar__item ${isActive ? 'bec-sidebar__item--active' : ''}`}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => {
                    onSelectSlide(index);
                    onClose();
                  }}
                >
                  <span className="bec-sidebar__num">{paddedNumber}</span>
                  <span className="bec-sidebar__item-body">
                    <span className="bec-sidebar__item-title">{slide.sidebarLabel}</span>
                    {slide.sectionTag && (
                      <span className="bec-sidebar__item-tag">{slide.sectionTag}</span>
                    )}
                  </span>
                  {isCompleted ? (
                    <span
                      className="bec-sidebar__badge bec-sidebar__badge--done"
                      title="Activity completed"
                      aria-label="Completed"
                    >
                      <Check size={12} aria-hidden="true" />
                    </span>
                  ) : isVisited && !isActive ? (
                    <span
                      className="bec-sidebar__dot"
                      title="Visited"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="bec-sidebar__footer">
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetProgress}
            className="bec-sidebar__reset"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset lesson progress
          </Button>
        </div>
      </aside>
    </>
  );
}
