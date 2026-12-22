import { useEffect, useState } from 'react';
import { Check, Eye, FileText, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import type { MultipleChoiceQuestion } from '../../types/activity';
import type { DialogueLine } from '../../types/lesson';
import { isSpeechSupported, speakText, stopSpeech } from '../../utils/speech';
import { Button } from '../ui/Button';
import { FeedbackMessage } from '../ui/FeedbackMessage';
import './activities.css';

interface ListeningQuizActivityProps {
  dialogueTitle: string;
  dialogueLines: DialogueLine[];
  questions: MultipleChoiceQuestion[];
  onComplete: () => void;
}

export function ListeningQuizActivity({
  dialogueTitle,
  dialogueLines,
  questions,
  onComplete,
}: ListeningQuizActivityProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [showTranscript, setShowTranscript] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  const speechAvailable = isSpeechSupported();

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handlePlay = () => {
    if (!speechAvailable) return;
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
      return;
    }

    const fullScript = dialogueLines
      .map((line) => `${line.speaker} says: ${line.text}`)
      .join(' ');
    setIsPlaying(true);
    speakText(fullScript, {
      rate: 0.92,
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const correctCount = questions.filter((q) => answers[q.id] === q.correctOptionId).length;
  const allCorrect = checked && correctCount === questions.length;

  const handleCheck = () => {
    setChecked(true);
    if (correctCount === questions.length) {
      onComplete();
    }
  };

  const handleShowAnswers = () => {
    const sol: Record<string, string> = {};
    questions.forEach((q) => {
      sol[q.id] = q.correctOptionId;
    });
    setAnswers(sol);
    setChecked(true);
    onComplete();
  };

  const handleReset = () => {
    setAnswers({});
    setChecked(false);
  };

  return (
    <div className="act-section">
      <div className="act-listening-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div className="act-audio-box">
            <div className="act-audio-controls">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Volume2 size={18} color="var(--color-brand)" aria-hidden="true" />
                <strong style={{ fontSize: '0.9375rem' }}>{dialogueTitle}</strong>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Button
                  variant={isPlaying ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={handlePlay}
                  disabled={!speechAvailable}
                  aria-label={isPlaying ? 'Stop audio' : 'Play dialogue audio'}
                >
                  {isPlaying ? (
                    <>
                      <Square size={14} aria-hidden="true" />
                      Stop Audio
                    </>
                  ) : (
                    <>
                      <Play size={14} aria-hidden="true" />
                      Listen (TTS)
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowTranscript((prev) => !prev)}
                >
                  <FileText size={14} aria-hidden="true" />
                  {showTranscript ? 'Hide Script' : 'Show Script'}
                </Button>
              </div>
            </div>
            <p className="act-audio-note">
              {speechAvailable
                ? 'Note: No pre-recorded audio file was bundled with the source slides; using browser speech synthesis as an accessible fallback.'
                : 'Audio playback is unavailable in this browser (no pre-recorded audio file provided). Please read the dialogue script below.'}
            </p>
          </div>

          {showTranscript && (
            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-app)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.625rem',
              }}
            >
              {dialogueLines.map((line) => (
                <p key={line.id} style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.5 }}>
                  <strong
                    style={{
                      color:
                        line.speaker === 'Customer'
                          ? 'var(--color-brand)'
                          : 'var(--color-forest)',
                    }}
                  >
                    {line.speaker}:{' '}
                  </strong>
                  {line.text}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="act-quiz-group">
          {questions.map((q, idx) => {
            const selected = answers[q.id];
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
                <p className="act-q-prompt">
                  {idx + 1}. {q.prompt}
                </p>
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
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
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
      </div>

      {checked && (
        <FeedbackMessage
          status={allCorrect ? 'success' : 'error'}
          title={allCorrect ? 'Well done!' : 'Check your answers'}
          message={
            allCorrect
              ? `All ${questions.length} listening comprehension answers are correct.`
              : `You answered ${correctCount} out of ${questions.length} correctly.`
          }
        />
      )}

      <div className="act-toolbar">
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
          {Object.keys(answers).length} of {questions.length} answered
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
