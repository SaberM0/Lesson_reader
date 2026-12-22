interface ProgressBarProps {
  percentage: number;
  currentSlide: number;
  totalSlides: number;
}

export function ProgressBar({ percentage, currentSlide, totalSlides }: ProgressBarProps) {
  return (
    <div className="bec-progress">
      <div
        className="bec-progress__track"
        role="progressbar"
        aria-valuenow={currentSlide}
        aria-valuemin={1}
        aria-valuemax={totalSlides}
        aria-label={`Lesson progress: ${percentage}%`}
      >
        <div className="bec-progress__fill" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
