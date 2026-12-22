import { Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '../ui/Button';

interface FullscreenButtonProps {
  isFullscreen: boolean;
  isSupported: boolean;
  onToggle: () => void;
}

export function FullscreenButton({
  isFullscreen,
  isSupported,
  onToggle,
}: FullscreenButtonProps) {
  if (!isSupported) return null;

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={onToggle}
      aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
      title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Enter fullscreen'}
      className="bec-fullscreen-btn"
    >
      {isFullscreen ? (
        <>
          <Minimize2 size={16} aria-hidden="true" />
          <span className="bec-fullscreen-btn__label">Exit</span>
        </>
      ) : (
        <>
          <Maximize2 size={16} aria-hidden="true" />
          <span className="bec-fullscreen-btn__label">Fullscreen</span>
        </>
      )}
    </Button>
  );
}
