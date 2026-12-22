import { useState } from 'react';
import { Check, Eye, RotateCcw } from 'lucide-react';
import type {
  FillBlankQuestion,
  MultipleChoiceQuestion,
  TrueFalseQuestion,
} from '../../types/activity';
import { Button } from '../ui/Button';
import { FeedbackMessage } from '../ui/FeedbackMessage';
import './activities.css';

interface MixedQuizActivityProps {
  multipleChoice: MultipleChoiceQuestion[];
  fillInTheBlank: FillBlankQuestion[];
  trueOrFalse: TrueFalseQuestion[];
  onComplete: () => void;
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

export function MixedQuizActivity({
  multipleChoice,
  fillInTheBlank,
  trueOrFalse,
  onComplete,
}: MixedQuizActivityProps) {
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [blankAnswers, setBlankAnswers] = useState<Record<string, string>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState(false);

  const totalQuestions =
    multipleChoice.length + fillInTheBlank.length + trueOrFalse.length;

  const isBlankCorrect = (q: FillBlankQuestion, val: string | undefined): boolean => {
    const normalized = normalizeText(val ?? '');
    const accepted = q.acceptedAnswers ?? [q.correctAnswer];
    return accepted.some((ans) => normalizeText(ans) === normalized);
  };

  const correctCount =
    multipleChoice.filter((q) => mcqAnswers[q.id] === q.correctOptionId).length +
    fillInTheBlank.filter((q) => isBlankCorrect(q, blankAnswers[q.id])).length +
    trueOrFalse.filter((q) => tfAnswers[q.id] === q.correctAnswer).length;

  const handleCheck = () => {
    setChecked(true);
    if (correctCount === totalQuestions) {
      onComplete();
    }
  };

  const handleShowAnswers = () => {
    const nextMcq: Record<string, string> = {};
    multipleChoice.forEach((q) => {
      nextMcq[q.id] = q.correctOptionId;
    });
    const nextBlanks: Record<string, string> = {};
    fillInTheBlank.forEach((q) => {
      nextBlanks[q.id] = q.correctAnswer;
    });
    const nextTf: Record<string, boolean> = {};
    trueOrFalse.forEach((q) => {
      nextTf[q.id] = q.correctAnswer;
    });
    setMcqAnswers(nextMcq);
    setBlankAnswers(nextBlanks);
    setTfAnswers(nextTf);
    setChecked(true);
    onComplete();
  };

  const handleReset = () => {
    setMcqAnswers({});
    setBlankAnswers({});
    setTfAnswers({});
    setChecked(false);
  };

  const allCorrect = checked && correctCount === totalQuestions;

  return (
    <div className="act-section">
      <div className="act-quiz-group">
        <h3 className="act-quiz-group__title">Multiple Choice</h3>
        {multipleChoice.map((q) => {
          const selected = mcqAnswers[q.id];
          const isCorrect = checked && selected === q.correctOptionId;
          const isIncorrect = checked && selected !== q.correctOptionId;

          return (
            <div
              key={q.id}
              className={[
                'act-q-card',
                isCorrect && 'act-q-card--correct',
                isIncorrect && 'act-q-card--incorrect',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <p className="act-q-prompt">{q.prompt}</p>
              <div className="act-options" role="radiogroup" aria-label={q.prompt}>
                {q.options.map((opt) => {
                  const isSelected = selected === opt.id;
                  const showCorrect = checked && opt.id === q.correctOptionId;
                  const showWrong = checked && isSelected && opt.id !== q.correctOptionId;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        if (checked) setChecked(false);
                        setMcqAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                      }}
                      className={[
                        'act-option',
                        isSelected && !checked && 'act-option--selected',
                        showCorrect && 'act-option--correct',
                        showWrong && 'act-option--incorrect',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <span className="act-option__letter">{opt.label}</span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="act-quiz-group">
        <h3 className="act-quiz-group__title">Complete the Sentences</h3>
        {fillInTheBlank.map((q) => {
          const val = blankAnswers[q.id] ?? '';
          const correct = isBlankCorrect(q, val);
          return (
            <div
              key={q.id}
              className={[
                'act-q-card',
                checked && correct && 'act-q-card--correct',
                checked && !correct && 'act-q-card--incorrect',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="act-blank-row">
                <label htmlFor={`blank-${q.id}`}>{q.before}</label>
                <input
                  id={`blank-${q.id}`}
                  type="text"
                  className="act-blank-input"
                  value={val}
                  placeholder="Type answer..."
                  onChange={(e) => {
                    if (checked) setChecked(false);
                    setBlankAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                  }}
                />
                <span>{q.after}</span>
              </div>
              {checked && !correct && (
                <span style={{ fontSize: '0.8125rem', color: 'var(--color-error)' }}>
                  Correct answer: <strong>{q.correctAnswer}</strong>
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="act-quiz-group">
        <h3 className="act-quiz-group__title">True or False</h3>
        {trueOrFalse.map((q) => {
          const val = tfAnswers[q.id];
          const isCorrect = checked && val === q.correctAnswer;
          const isIncorrect = checked && val !== q.correctAnswer;

          return (
            <div
              key={q.id}
              className={[
                'act-q-card',
                isCorrect && 'act-q-card--correct',
                isIncorrect && 'act-q-card--incorrect',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <p className="act-q-prompt">{q.statement}</p>
              <div className="act-tf-row">
                {[true, false].map((choice) => {
                  const isSelected = val === choice;
                  return (
                    <button
                      key={String(choice)}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        if (checked) setChecked(false);
                        setTfAnswers((prev) => ({ ...prev, [q.id]: choice }));
                      }}
                      className={`act-tf-btn ${isSelected ? 'act-tf-btn--selected' : ''}`}
                    >
                      {choice ? 'True' : 'False'}
                    </button>
                  );
                })}
              </div>
              {checked && isIncorrect && (
                <span style={{ fontSize: '0.8125rem', color: 'var(--color-error)' }}>
                  Correct answer: <strong>{q.correctAnswer ? 'True' : 'False'}</strong>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {checked && (
        <FeedbackMessage
          status={allCorrect ? 'success' : 'error'}
          title={allCorrect ? 'Great job!' : 'Review your answers'}
          message={
            allCorrect
              ? `You answered all ${totalQuestions} questions correctly.`
              : `You got ${correctCount} out of ${totalQuestions} correct.`
          }
        />
      )}

      <div className="act-toolbar">
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
          {totalQuestions} questions total
        </span>
        <div className="act-toolbar__actions">
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw size={14} aria-hidden="true" />
            Retry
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
