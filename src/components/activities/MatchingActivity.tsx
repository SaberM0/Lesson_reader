import { useMemo, useState } from 'react';
import { Check, Eye, RotateCcw } from 'lucide-react';
import type { MatchingPair } from '../../types/activity';
import { Button } from '../ui/Button';
import { FeedbackMessage } from '../ui/FeedbackMessage';
import './activities.css';

interface MatchingActivityProps {
  leftColumnTitle: string;
  rightColumnTitle: string;
  pairs: MatchingPair[];
  onComplete: () => void;
}

function deterministicShuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = (i * 7 + 3) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function MatchingActivity({
  leftColumnTitle,
  rightColumnTitle,
  pairs,
  onComplete,
}: MatchingActivityProps) {
  const shuffledRight = useMemo(() => deterministicShuffle(pairs), [pairs]);

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const handleLeftClick = (leftId: string) => {
    if (checked) setChecked(false);
    setSelectedLeftId((prev) => (prev === leftId ? null : leftId));
  };

  const handleRightClick = (rightId: string) => {
    if (checked) setChecked(false);

    if (!selectedLeftId) {
      const existingLeft = Object.keys(matches).find((k) => matches[k] === rightId);
      if (existingLeft) {
        setMatches((prev) => {
          const next = { ...prev };
          delete next[existingLeft];
          return next;
        });
      }
      return;
    }

    setMatches((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (next[k] === rightId) {
          delete next[k];
        }
      }
      next[selectedLeftId] = rightId;
      return next;
    });
    setSelectedLeftId(null);
  };

  const handleCheck = () => {
    setChecked(true);
    const allCorrect =
      pairs.length > 0 && pairs.every((pair) => matches[pair.id] === pair.id);
    if (allCorrect) {
      onComplete();
    }
  };

  const handleShowAnswers = () => {
    const solution: Record<string, string> = {};
    for (const pair of pairs) {
      solution[pair.id] = pair.id;
    }
    setMatches(solution);
    setSelectedLeftId(null);
    setChecked(true);
    onComplete();
  };

  const handleReset = () => {
    setMatches({});
    setSelectedLeftId(null);
    setChecked(false);
  };

  const pairedCount = Object.keys(matches).length;
  const correctCount = pairs.filter((p) => matches[p.id] === p.id).length;
  const allCorrect = checked && correctCount === pairs.length;

  return (
    <div className="act-section">
      <div className="act-match-grid">
        <div className="act-match-col">
          <h3 className="act-match-col__title">{leftColumnTitle}</h3>
          {pairs.map((pair, idx) => {
            const pairNum = idx + 1;
            const isSelected = selectedLeftId === pair.id;
            const matchedRightId = matches[pair.id];
            const isCorrect = checked && matchedRightId === pair.id;
            const isIncorrect = checked && matchedRightId !== pair.id;

            return (
              <button
                key={pair.id}
                type="button"
                onClick={() => handleLeftClick(pair.id)}
                className={[
                  'act-match-card',
                  isSelected && 'act-match-card--selected',
                  matchedRightId && !checked && 'act-match-card--paired',
                  isCorrect && 'act-match-card--correct',
                  isIncorrect && 'act-match-card--incorrect',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-pressed={isSelected}
              >
                <span>
                  {pair.leftLabel && <strong>{pair.leftLabel}: </strong>}
                  {pair.left}
                </span>
                <span className="act-match-badge">{pairNum}</span>
              </button>
            );
          })}
        </div>

        <div className="act-match-col">
          <h3 className="act-match-col__title">{rightColumnTitle}</h3>
          {shuffledRight.map((rightItem) => {
            const matchedLeftId = Object.keys(matches).find(
              (k) => matches[k] === rightItem.id
            );
            const matchedLeftIndex = matchedLeftId
              ? pairs.findIndex((p) => p.id === matchedLeftId)
              : -1;
            const isCorrect = checked && matchedLeftId === rightItem.id;
            const isIncorrect = checked && matchedLeftId !== rightItem.id;

            return (
              <button
                key={rightItem.id}
                type="button"
                onClick={() => handleRightClick(rightItem.id)}
                className={[
                  'act-match-card',
                  matchedLeftId && !checked && 'act-match-card--paired',
                  isCorrect && 'act-match-card--correct',
                  isIncorrect && 'act-match-card--incorrect',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span>
                  {rightItem.rightLabel && <strong>{rightItem.rightLabel}: </strong>}
                  {rightItem.right}
                </span>
                {matchedLeftIndex >= 0 && (
                  <span className="act-match-badge" aria-label={`Matched with item ${matchedLeftIndex + 1}`}>
                    {matchedLeftIndex + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {checked && (
        <FeedbackMessage
          status={allCorrect ? 'success' : 'error'}
          title={allCorrect ? 'Excellent!' : 'Keep trying'}
          message={
            allCorrect
              ? `All ${pairs.length} pairs are matched correctly.`
              : `You matched ${correctCount} out of ${pairs.length} pairs correctly. Click a left item and then its matching response to update.`
          }
        />
      )}

      <div className="act-toolbar">
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
          {selectedLeftId
            ? 'Now select a matching item on the right.'
            : `${pairedCount} of ${pairs.length} paired`}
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
          <Button
            variant="primary"
            size="sm"
            onClick={handleCheck}
            disabled={pairedCount < pairs.length}
          >
            <Check size={14} aria-hidden="true" />
            Check Answers
          </Button>
        </div>
      </div>
    </div>
  );
}
