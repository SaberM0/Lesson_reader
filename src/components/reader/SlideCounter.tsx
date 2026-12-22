interface SlideCounterProps {
  current: number;
  total: number;
}

export function SlideCounter({ current, total }: SlideCounterProps) {
  const paddedCurrent = String(current).padStart(2, '0');
  const paddedTotal = String(total).padStart(2, '0');

  return (
    <div
      className="bec-counter"
      aria-label={`Slide ${current} of ${total}`}
      aria-live="polite"
    >
      <span className="bec-counter__current">{paddedCurrent}</span>
      <span className="bec-counter__sep" aria-hidden="true">
        /
      </span>
      <span className="bec-counter__total">{paddedTotal}</span>
    </div>
  );
}
