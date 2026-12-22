import { useEffect, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { loadActivityValue, saveActivityValue } from '../../utils/progress';
import { Button } from '../ui/Button';
import { FeedbackMessage } from '../ui/FeedbackMessage';
import './activities.css';

interface WritingActivityProps {
  lessonId: string;
  slideId: string;
  requirements: string[];
  minWords: number;
  maxWords: number;
  helpfulExpressions: string[];
  onComplete: () => void;
}

interface WritingDraft {
  subject: string;
  body: string;
  checkedItems: boolean[];
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function WritingActivity({
  lessonId,
  slideId,
  requirements,
  minWords,
  maxWords,
  helpfulExpressions,
  onComplete,
}: WritingActivityProps) {
  const [draft, setDraft] = useState<WritingDraft>(() =>
    loadActivityValue<WritingDraft>(lessonId, slideId, {
      subject: 'Complaint regarding my visit last weekend',
      body: '',
      checkedItems: requirements.map(() => false),
    })
  );
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    saveActivityValue(lessonId, slideId, draft);
  }, [lessonId, slideId, draft]);

  const wordCount = countWords(draft.body);
  const isInRange = wordCount >= minWords && wordCount <= maxWords;

  const handleInsertExpression = (expr: string) => {
    const cleanExpr = expr.replace(/…$/, ' ');
    setDraft((prev) => ({
      ...prev,
      body: prev.body ? `${prev.body.trimEnd()} ${cleanExpr}` : cleanExpr,
    }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    if (wordCount >= minWords) {
      onComplete();
    }
  };

  const handleClear = () => {
    setDraft({
      subject: 'Complaint regarding my visit last weekend',
      body: '',
      checkedItems: requirements.map(() => false),
    });
    setSubmitted(false);
  };

  return (
    <div className="act-section">
      <div className="act-writing-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="act-q-card">
            <h3 className="act-quiz-group__title">Include in your email:</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {requirements.map((req, idx) => (
                <label
                  key={req}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={draft.checkedItems[idx] ?? false}
                    onChange={(e) => {
                      const next = [...draft.checkedItems];
                      next[idx] = e.target.checked;
                      setDraft((prev) => ({ ...prev, checkedItems: next }));
                    }}
                  />
                  <span>{req}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="act-q-card">
            <h3 className="act-quiz-group__title">Useful expressions (click to insert):</h3>
            <div className="act-expr-chips">
              {helpfulExpressions.map((expr) => (
                <button
                  key={expr}
                  type="button"
                  className="act-expr-chip"
                  onClick={() => handleInsertExpression(expr)}
                >
                  + {expr}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="act-email-box">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <strong style={{ fontSize: '0.875rem' }}>To: Restaurant Manager</strong>
            <span
              className={`act-word-count ${
                isInRange ? 'act-word-count--ok' : 'act-word-count--warn'
              }`}
            >
              {wordCount} / {minWords}–{maxWords} words
            </span>
          </div>

          <label className="sr-only" htmlFor="email-subject">
            Email subject
          </label>
          <input
            id="email-subject"
            type="text"
            className="act-input"
            value={draft.subject}
            onChange={(e) => setDraft((prev) => ({ ...prev, subject: e.target.value }))}
            placeholder="Subject..."
          />

          <label className="sr-only" htmlFor="email-body">
            Complaint email body
          </label>
          <textarea
            id="email-body"
            className="act-textarea"
            value={draft.body}
            onChange={(e) => {
              if (submitted) setSubmitted(false);
              setDraft((prev) => ({ ...prev, body: e.target.value }));
            }}
            placeholder="Dear Manager,&#10;&#10;I visited your restaurant on..."
          />
        </div>
      </div>

      {submitted && (
        <FeedbackMessage
          status={isInRange ? 'success' : 'info'}
          title={isInRange ? 'Email saved!' : 'Keep writing'}
          message={
            isInRange
              ? `Great work! Your complaint email is ${wordCount} words (within the ${minWords}–${maxWords} word target) and is saved locally.`
              : `Your draft currently has ${wordCount} words. Aim for ${minWords}–${maxWords} words and include all four points.`
          }
        />
      )}

      <div className="act-toolbar">
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
          Your draft is automatically saved in this browser.
        </span>
        <div className="act-toolbar__actions">
          <Button variant="ghost" size="sm" onClick={handleClear}>
            <RotateCcw size={14} aria-hidden="true" />
            Clear Draft
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit}>
            <Check size={14} aria-hidden="true" />
            Save & Complete
          </Button>
        </div>
      </div>
    </div>
  );
}
