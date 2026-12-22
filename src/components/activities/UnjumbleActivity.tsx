import { useState } from 'react';
import { Check, Eye, RotateCcw } from 'lucide-react';
import type { UnjumbleItem } from '../../types/activity';
import { Button } from '../ui/Button';
import { FeedbackMessage } from '../ui/FeedbackMessage';
import './activities.css';

interface UnjumbleActivityProps {
  items: UnjumbleItem[];
  onComplete: () => void;
}

export function UnjumbleActivity({ items, onComplete }: UnjumbleActivityProps) {
  const [selectedIndices, setSelectedIndices] = useState<Record<string, number[]>>({});
  const [checked, setChecked] = useState(false);

  const handleSelectWord = (itemId: string, wordIdx: number) => {
    if (checked) setChecked(false);
    setSelectedIndices((prev) => {
      const current = prev[itemId] ?? [];
      if (current.includes(wordIdx)) return prev;
      return { ...prev, [itemId]: [...current, wordIdx] };
    });
  };

  const handleRemoveWord = (itemId: string, positionInTray: number) => {
    if (checked) setChecked(false);
    setSelectedIndices((prev) => {
      const current = prev[itemId] ?? [];
      return {
        ...prev,
        [itemId]: current.filter((_, idx) => idx !== positionInTray),
      };
    });
  };

  const getBuiltSentence = (item: UnjumbleItem): string => {
    const indices = selectedIndices[item.id] ?? [];
    return indices.map((i) => item.words[i]).join(' ');
  };

  const isItemCorrect = (item: UnjumbleItem): boolean => {
    return getBuiltSentence(item) === item.sentence;
  };

  const correctCount = items.filter(isItemCorrect).length;
  const allCorrect = checked && correctCount === items.length;

  const handleCheck = () => {
    setChecked(true);
    if (correctCount === items.length) {
      onComplete();
    }
  };

  const handleShowAnswers = () => {
    const sol: Record<string, number[]> = {};
    for (const item of items) {
      const targetWords = item.sentence.split(' ');
      const used = new Set<number>();
      const order: number[] = [];
      for (const tw of targetWords) {
        const idx = item.words.findIndex((w, i) => w === tw && !used.has(i));
        if (idx >= 0) {
          used.add(idx);
          order.push(idx);
        }
      }
      sol[item.id] = order;
    }
    setSelectedIndices(sol);
    setChecked(true);
    onComplete();
  };

  const handleReset = () => {
    setSelectedIndices({});
    setChecked(false);
  };

  return (
    <div className="act-section">
      <div className="act-unjumble-list">
        {items.map((item, idx) => {
          const chosen = selectedIndices[item.id] ?? [];
          const correct = isItemCorrect(item);

          return (
            <div
              key={item.id}
              className={[
                'act-unjumble-card',
                checked && correct && 'act-unjumble-card--correct',
                checked && !correct && 'act-unjumble-card--incorrect',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                }}
              >
                <strong style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                  Sentence {idx + 1}
                </strong>
                {chosen.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (checked) setChecked(false);
                      setSelectedIndices((prev) => ({ ...prev, [item.id]: [] }));
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-text-muted)',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="act-word-tray" aria-label={`Answer tray for sentence ${idx + 1}`}>
                {chosen.length === 0 ? (
                  <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                    Tap words below in the correct order…
                  </span>
                ) : (
                  chosen.map((wordIdx, pos) => (
                    <button
                      key={`${item.id}-tray-${pos}`}
                      type="button"
                      className="act-word-chip act-word-chip--placed"
                      onClick={() => handleRemoveWord(item.id, pos)}
                      title="Click to remove"
                    >
                      {item.words[wordIdx]}
                    </button>
                  ))
                )}
              </div>

              <div className="act-word-bank" aria-label={`Word bank for sentence ${idx + 1}`}>
                {item.words.map((word, wordIdx) => {
                  const isUsed = chosen.includes(wordIdx);
                  if (isUsed) return null;
                  return (
                    <button
                      key={`${item.id}-bank-${wordIdx}`}
                      type="button"
                      className="act-word-chip"
                      onClick={() => handleSelectWord(item.id, wordIdx)}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>

              {checked && !correct && (
                <span style={{ fontSize: '0.8125rem', color: 'var(--color-error)' }}>
                  Correct order: <strong>{item.sentence}</strong>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {checked && (
        <FeedbackMessage
          status={allCorrect ? 'success' : 'error'}
          title={allCorrect ? 'All sentences unjumbled!' : 'Some sentences need adjustment'}
          message={
            allCorrect
              ? `All ${items.length} complaint sentences are in the right order.`
              : `${correctCount} of ${items.length} sentences are correct.`
          }
        />
      )}

      <div className="act-toolbar">
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
          Tap placed words to return them to the bank.
        </span>
        <div className="act-toolbar__actions">
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw size={14} aria-hidden="true" />
            Reset
          </Button>
          <Button variant="outline" size="sm" onClick={handleShowAnswers}>
            <Eye size={14} aria-hidden="true" />
            Show Answers
          </Button>
          <Button variant="primary" size="sm" onClick={handleCheck}>
            <Check size={14} aria-hidden="true" />
            Check Answers
          </Button>
        </div>
      </div>
    </div>
  );
}
