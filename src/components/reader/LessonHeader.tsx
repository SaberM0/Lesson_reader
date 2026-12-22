import { ChevronLeft, ChevronRight, Layers, PanelRightOpen, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { FullscreenButton } from './FullscreenButton';
import { SlideCounter } from './SlideCounter';

interface LessonHeaderProps {
  brandName: string;
  lessonTitle: string;
  currentSlide: number;
  totalSlides: number;
  canGoPrev: boolean;
  canGoNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  isFullscreen: boolean;
  isFullscreenSupported: boolean;
  onToggleFullscreen: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function LessonHeader({
  brandName,
  lessonTitle,
  currentSlide,
  totalSlides,
  canGoPrev,
  canGoNext,
  onPrev,
  onNext,
  isFullscreen,
  isFullscreenSupported,
  onToggleFullscreen,
  isSidebarOpen,
  onToggleSidebar,
}: LessonHeaderProps) {
  return (
    <header className="bec-header">
      <div className="bec-header__brand">
        <div className="bec-brand-icon" aria-hidden="true">
          <Layers size={18} />
        </div>
        <div className="bec-brand-text">
          <span className="bec-brand-name">
            {brandName === 'Boston English Center' ? (
              <>
                Boston <span className="bec-brand-name__accent">English Center</span>
              </>
            ) : (
              brandName
            )}
          </span>
          <span className="bec-brand-lesson">{lessonTitle}</span>
        </div>
      </div>

      <nav className="bec-header__nav" aria-label="Slide navigation">
        <Button
          variant="secondary"
          size="md"
          onClick={onPrev}
          disabled={!canGoPrev}
          aria-label="Previous slide"
          className="bec-nav-btn"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span className="bec-nav-btn__label">PREVIOUS</span>
        </Button>

        <SlideCounter current={currentSlide} total={totalSlides} />

        <Button
          variant="primary"
          size="md"
          onClick={onNext}
          disabled={!canGoNext}
          aria-label="Next slide"
          className="bec-nav-btn"
        >
          <span className="bec-nav-btn__label">NEXT SLIDE</span>
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </nav>

      <div className="bec-header__actions">
        <FullscreenButton
          isFullscreen={isFullscreen}
          isSupported={isFullscreenSupported}
          onToggle={onToggleFullscreen}
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={onToggleSidebar}
          aria-expanded={isSidebarOpen}
          aria-controls="slide-navigation-drawer"
          aria-label={isSidebarOpen ? 'Close slide index' : 'Open slide index'}
          className="bec-drawer-toggle"
        >
          {isSidebarOpen ? <X size={16} aria-hidden="true" /> : <PanelRightOpen size={16} aria-hidden="true" />}
          <span className="bec-drawer-toggle__label">Slides</span>
        </Button>
      </div>
    </header>
  );
}
