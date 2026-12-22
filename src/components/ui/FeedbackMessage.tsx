import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import './ui.css';

interface FeedbackMessageProps {
  status: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
}

export function FeedbackMessage({ status, title, message }: FeedbackMessageProps) {
  const Icon = status === 'success' ? CheckCircle2 : status === 'error' ? AlertCircle : Info;

  return (
    <div
      className={`bec-feedback bec-feedback--${status}`}
      role={status === 'error' ? 'alert' : 'status'}
      aria-live="polite"
    >
      <Icon className="bec-feedback__icon" size={18} aria-hidden="true" />
      <div className="bec-feedback__body">
        {title && <strong className="bec-feedback__title">{title}</strong>}
        <span>{message}</span>
      </div>
    </div>
  );
}
