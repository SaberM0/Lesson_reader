import { useMemo, useState } from 'react';
import { Check, Eye, RotateCcw } from 'lucide-react';
import type { CategoryGroup, CategoryItem } from '../../types/activity';
import { Button } from '../ui/Button';
import { FeedbackMessage } from '../ui/FeedbackMessage';
import './activities.css';

interface CategorySortActivityProps {
  groups: CategoryGroup[];
  items: CategoryItem[];
  columnsCount?: 2 | 3;
  onComplete: () => void;
}

function deterministicShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = (i * 5 + 2) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function CategorySortActivity({
  groups,
  items,
  columnsCount = 2,
  onComplete,
}: CategorySortActivityProps) {
  const shuffledItems = useMemo(() => deterministicShuffle(items), [items]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const unplacedItems = shuffledItems.filter((item) => !placements[item.id]);

  const handleSelectPoolItem = (itemId: string) => {
    if (checked) setChecked(false);
    setSelectedItemId((prev) => (prev === itemId ? null : itemId));
  };

  const handlePlaceInGroup = (groupId: string) => {
    if (!selectedItemId) return;
    if (checked) setChecked(false);
    setPlacements((prev) => ({ ...prev, [selectedItemId]: groupId }));
    setSelectedItemId(null);
  };

  const handleReturnToPool = (itemId: string) => {
    if (checked) setChecked(false);
    setPlacements((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  const correctCount = items.filter((item) => placements[item.id] === item.correctGroupId).length;
  const allCorrect = checked && correctCount === items.length;

  const handleCheck = () => {
    setChecked(true);
    if (correctCount === items.length) {
      onComplete();
    }
  };

  const handleShowAnswers = () => {
    const sol: Record<string, string> = {};
    items.forEach((item) => {
      sol[item.id] = item.correctGroupId;
    });
    setPlacements(sol);
    setSelectedItemId(null);
    setChecked(true);
    onComplete();
  };

  const handleReset = () => {
    setPlacements({});
    setSelectedItemId(null);
    setChecked(false);
  };

  return (
    <div className="act-section">
      <div className="act-sort-pool" aria-label="Unsorted sentences">
        {unplacedItems.length === 0 ? (
          <span className="act-sort-pool__empty">
            All sentences placed! Click any placed card to move it back, or check your answers.
          </span>
        ) : (
          unplacedItems.map((item) => {
            const isSelected = selectedItemId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPoolItem(item.id)}
                className={`act-sort-chip ${isSelected ? 'act-sort-chip--selected' : ''}`}
                aria-pressed={isSelected}
              >
                {item.text}
              </button>
            );
          })
        )}
      </div>

      <div className={`act-sort-groups act-sort-groups--${columnsCount}`}>
        {groups.map((group) => {
          const groupItems = items.filter((item) => placements[item.id] === group.id);
          return (
            <div
              key={group.id}
              onClick={() => handlePlaceInGroup(group.id)}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && selectedItemId) {
                  e.preventDefault();
                  handlePlaceInGroup(group.id);
                }
              }}
              role="region"
              aria-label={group.title}
              tabIndex={selectedItemId ? 0 : -1}
              className={`act-sort-group ${selectedItemId ? 'act-sort-group--target' : ''}`}
            >
              <h3 className="act-sort-group__title">{group.title}</h3>
              <div className="act-sort-group__items">
                {groupItems.map((item) => {
                  const isCorrect = checked && item.correctGroupId === group.id;
                  const isIncorrect = checked && item.correctGroupId !== group.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReturnToPool(item.id);
                      }}
                      title="Click to return to pool"
                      className={[
                        'act-sort-chip',
                        isCorrect && 'act-sort-chip--correct',
                        isIncorrect && 'act-sort-chip--incorrect',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {item.text}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {checked && (
        <FeedbackMessage
          status={allCorrect ? 'success' : 'error'}
          title={allCorrect ? 'Perfect sorting!' : 'Some items are in the wrong group'}
          message={
            allCorrect
              ? `All ${items.length} expressions are sorted into the correct groups.`
              : `${correctCount} of ${items.length} expressions are in the right group. Click any highlighted card to move it back.`
          }
        />
      )}

      <div className="act-toolbar">
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
          {selectedItemId
            ? 'Select a category box below to place the highlighted sentence.'
            : `${Object.keys(placements).length} of ${items.length} sorted`}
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
            disabled={unplacedItems.length > 0}
          >
            <Check size={14} aria-hidden="true" />
            Check Answers
          </Button>
        </div>
      </div>
    </div>
  );
}
