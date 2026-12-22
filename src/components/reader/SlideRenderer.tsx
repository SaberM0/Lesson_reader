import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import type { LessonSlide } from '../../types/lesson';
import { loadActivityValue, saveActivityValue } from '../../utils/progress';
import { isSpeechSupported, speakText, stopSpeech } from '../../utils/speech';
import { CategorySortActivity } from '../activities/CategorySortActivity';
import { ListeningQuizActivity } from '../activities/ListeningQuizActivity';
import { MatchingActivity } from '../activities/MatchingActivity';
import { MixedQuizActivity } from '../activities/MixedQuizActivity';
import { UnjumbleActivity } from '../activities/UnjumbleActivity';
import { WritingActivity } from '../activities/WritingActivity';
import { Button } from '../ui/Button';
import { FeedbackMessage } from '../ui/FeedbackMessage';
import './slides.css';

interface SlideRendererProps {
  lessonId: string;
  slide: LessonSlide;
  totalSlides: number;
  visitedCount: number;
  completedActivitiesCount: number;
  totalInteractiveCount: number;
  onStartLesson: () => void;
  onActivityComplete: (slideId: string) => void;
}

export function SlideRenderer({
  lessonId,
  slide,
  totalSlides,
  visitedCount,
  completedActivitiesCount,
  totalInteractiveCount,
  onStartLesson,
  onActivityComplete,
}: SlideRendererProps) {
  const [rolePlayHide, setRolePlayHide] = useState<'none' | 'Customer' | 'Waiter'>('none');
  const [isSpeakingDialogue, setIsSpeakingDialogue] = useState(false);
  const [reflectionText, setReflectionText] = useState(() =>
    loadActivityValue<string>(lessonId, 'slide-17-reflection', '')
  );
  const [reflectionSaved, setReflectionSaved] = useState(false);

  const speechAvailable = isSpeechSupported();

  useEffect(() => {
    stopSpeech();
    setIsSpeakingDialogue(false);
    setRolePlayHide('none');
  }, [slide.id]);

  useEffect(() => {
    saveActivityValue(lessonId, 'slide-17-reflection', reflectionText);
  }, [lessonId, reflectionText]);

  switch (slide.type) {
    case 'cover':
      return (
        <div className="slide-cover">
          <div className="slide-cover__bar" aria-hidden="true" />
          <div className="slide-cover__content">
            <div className="slide-cover__meta">
              <div>{slide.level}</div>
              <div>{slide.unit}</div>
            </div>
            <div className="slide-cover__hero">
              <span className="slide-cover__lesson">{slide.lessonLabel}</span>
              <h2 className="slide-cover__title">{slide.mainTitle}</h2>
            </div>
            <div className="slide-cover__cta">
              <Button variant="success" size="lg" onClick={onStartLesson}>
                Start Lesson
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      );

    case 'objectives':
      return (
        <div className="slide-objectives">
          <div className="slide-objectives__bar" aria-hidden="true" />
          <div className="slide-objectives__content">
            <h2 className="slide-objectives__title">{slide.title}</h2>
            <p className="slide-objectives__lead">{slide.leadIn}</p>
            <ul className="slide-objectives__list">
              {slide.objectives.map((obj) => (
                <li key={obj} className="slide-objectives__item">
                  <span className="slide-objectives__bullet" aria-hidden="true">
                    <CheckCircle2 size={14} />
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );

    case 'matching':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">{slide.heading}</h2>
            {slide.subheading && (
              <p className="slide-subtitle" style={{ fontWeight: 700 }}>
                {slide.subheading}
              </p>
            )}
            <p className="slide-subtitle">{slide.instructions}</p>
          </div>
          <MatchingActivity
            key={slide.id}
            leftColumnTitle={slide.leftColumnTitle}
            rightColumnTitle={slide.rightColumnTitle}
            pairs={slide.pairs}
            onComplete={() => onActivityComplete(slide.id)}
          />
        </div>
      );

    case 'discussion':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">Discussion: {slide.topic}</h2>
            <p className="slide-subtitle">
              Discuss these questions with your partner or teacher.
            </p>
          </div>
          <div className="slide-discussion-list">
            {slide.questions.map((question, idx) => (
              <div key={question} className="slide-discussion-card">
                <span className="slide-discussion-num">{idx + 1}</span>
                <p className="slide-discussion-text">{question}</p>
              </div>
            ))}
          </div>
        </div>
      );

    case 'dialogue': {
      const handleSpeakDialogue = () => {
        if (!speechAvailable) return;
        if (isSpeakingDialogue) {
          stopSpeech();
          setIsSpeakingDialogue(false);
          return;
        }
        const script = slide.lines.map((l) => `${l.speaker}: ${l.text}`).join(' ');
        setIsSpeakingDialogue(true);
        speakText(script, {
          rate: 0.94,
          onEnd: () => setIsSpeakingDialogue(false),
          onError: () => setIsSpeakingDialogue(false),
        });
      };

      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">{slide.title}</h2>
            <p className="slide-subtitle">
              {slide.instructionNote ?? slide.promptText}
            </p>
          </div>

          <div className="slide-dialogue-layout">
            <div className="slide-dialogue-box" aria-label="Dialogue transcript">
              {slide.lines.map((line) => {
                const isHidden = rolePlayHide === line.speaker;
                return (
                  <div
                    key={line.id}
                    className={`slide-dialogue-line ${
                      isHidden ? 'slide-dialogue-line--hidden' : ''
                    }`}
                  >
                    <span
                      className={`slide-speaker ${
                        line.speaker === 'Customer'
                          ? 'slide-speaker--customer'
                          : 'slide-speaker--waiter'
                      }`}
                    >
                      {line.speaker}:
                    </span>
                    <span>
                      {isHidden ? '[Your turn to speak this line aloud]' : line.text}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="slide-video-card">
              <div className="slide-video-poster">
                <span style={{ fontSize: '0.75rem', opacity: 0.8, fontWeight: 700 }}>
                  VIDEO REFERENCE
                </span>
                <strong style={{ fontSize: '1rem', lineHeight: 1.35 }}>
                  {slide.videoTitle}
                </strong>
                {slide.videoSubtitle && (
                  <span style={{ fontSize: '0.8125rem', opacity: 0.85 }}>
                    {slide.videoSubtitle}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <Button
                  variant={isSpeakingDialogue ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={handleSpeakDialogue}
                  disabled={!speechAvailable}
                >
                  {isSpeakingDialogue ? (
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

                {slide.videoUrl && (
                  <a
                    href={slide.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bec-btn bec-btn--secondary bec-btn--sm"
                    style={{ textDecoration: 'none' }}
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                    Watch on YouTube
                  </a>
                )}
              </div>

              {slide.enableRolePlay && (
                <div
                  style={{
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      color: 'var(--color-text-muted)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.375rem',
                    }}
                  >
                    <MessageSquare size={13} aria-hidden="true" />
                    ROLE-PLAY PRACTICE
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                    {(['none', 'Customer', 'Waiter'] as const).map((mode) => (
                      <Button
                        key={mode}
                        variant={rolePlayHide === mode ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setRolePlayHide(mode)}
                      >
                        {mode === 'none' ? 'Show All' : `Play ${mode}`}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    case 'vocabulary':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">{slide.title}</h2>
            <p className="slide-subtitle">
              {speechAvailable
                ? 'Review each word or phrase and click the speaker icon to hear pronunciation.'
                : 'Review each word or phrase and its meaning.'}
            </p>
          </div>

          <div className="slide-vocab-table-wrap">
            <table className="slide-vocab-table">
              <thead>
                <tr>
                  <th>Word / Phrase</th>
                  <th>Meaning</th>
                  {speechAvailable && <th style={{ width: '64px' }}>Audio</th>}
                </tr>
              </thead>
              <tbody>
                {slide.items.map((item) => (
                  <tr key={item.id}>
                    <td className="slide-vocab-word">{item.word}</td>
                    <td>{item.meaning}</td>
                    {speechAvailable && (
                      <td>
                        <button
                          type="button"
                          className="slide-vocab-speak"
                          onClick={() => speakText(item.word, { rate: 0.9 })}
                          aria-label={`Pronounce ${item.word}`}
                          title={`Listen to "${item.word}"`}
                        >
                          <Volume2 size={15} aria-hidden="true" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 'mixed-quiz':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">{slide.title}</h2>
            <p className="slide-subtitle">{slide.instructions}</p>
          </div>
          <MixedQuizActivity
            key={slide.id}
            multipleChoice={slide.multipleChoice}
            fillInTheBlank={slide.fillInTheBlank}
            trueOrFalse={slide.trueOrFalse}
            onComplete={() => onActivityComplete(slide.id)}
          />
        </div>
      );

    case 'listening-quiz':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">{slide.title}</h2>
            <p className="slide-subtitle">{slide.instructions}</p>
          </div>
          <ListeningQuizActivity
            key={slide.id}
            dialogueTitle={slide.dialogueTitle}
            dialogueLines={slide.dialogueLines}
            questions={slide.questions}
            onComplete={() => onActivityComplete(slide.id)}
          />
        </div>
      );

    case 'language-chart':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">{slide.title}</h2>
          </div>

          <div className="slide-lang-banner">
            <h3>{slide.chartTitle}</h3>
            <p>{slide.chartSubtitle}</p>
          </div>

          <div className="slide-lang-cols">
            {slide.columns.map((col) => (
              <section
                key={col.id}
                className={`slide-lang-col slide-lang-col--${col.tone}`}
                aria-label={col.title}
              >
                <div className="slide-lang-col__head">
                  <h4>
                    {col.stepNumber}. {col.title}
                  </h4>
                  <p>{col.description}</p>
                </div>
                <div className="slide-lang-col__bubble">“{col.speechBubble}”</div>
                <div className="slide-lang-col__label">USEFUL EXPRESSIONS</div>
                <ul className="slide-lang-col__list">
                  {col.expressions.map((expr) => (
                    <li key={expr}>{expr}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      );

    case 'unjumble':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">
              {slide.title}: {slide.activityTitle}
            </h2>
            <p className="slide-subtitle">{slide.instructions}</p>
          </div>
          <UnjumbleActivity
            key={slide.id}
            items={slide.items}
            onComplete={() => onActivityComplete(slide.id)}
          />
        </div>
      );

    case 'category-sort':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">{slide.title}</h2>
            <p className="slide-subtitle">{slide.instructions}</p>
          </div>
          <CategorySortActivity
            key={slide.id}
            groups={slide.groups}
            items={slide.items}
            columnsCount={slide.columnsCount}
            onComplete={() => onActivityComplete(slide.id)}
          />
        </div>
      );

    case 'writing':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">{slide.title}</h2>
            <p className="slide-subtitle">{slide.prompt}</p>
          </div>
          <WritingActivity
            key={slide.id}
            lessonId={lessonId}
            slideId={slide.id}
            requirements={slide.requirements}
            minWords={slide.minWords}
            maxWords={slide.maxWords}
            helpfulExpressions={slide.helpfulExpressions}
            onComplete={() => onActivityComplete(slide.id)}
          />
        </div>
      );

    case 'reflection':
      return (
        <div className="slide-wrap">
          <div className="slide-header">
            {slide.sectionTag && <span className="slide-tag">{slide.sectionTag}</span>}
            <h2 className="slide-title">{slide.title}</h2>
          </div>

          <div className="slide-reflection">
            <div className="act-q-card">
              <label htmlFor="reflection-input" className="act-q-prompt">
                {slide.question}
              </label>
              <textarea
                id="reflection-input"
                className="act-textarea"
                style={{ minHeight: '110px' }}
                value={reflectionText}
                onChange={(e) => {
                  setReflectionSaved(false);
                  setReflectionText(e.target.value);
                }}
                placeholder="Write a new word or expression you learnt today..."
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setReflectionSaved(true);
                    if (reflectionText.trim().length > 0) {
                      onActivityComplete(slide.id);
                    }
                  }}
                >
                  Save Reflection
                </Button>
              </div>
            </div>

            {reflectionSaved && (
              <FeedbackMessage
                status="success"
                title="Reflection saved!"
                message="Your takeaway has been saved locally."
              />
            )}

            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-app)',
                display: 'flex',
                justifyContent: 'space-around',
                textAlign: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-brand)' }}>
                  {visitedCount} / {totalSlides}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                  Slides Viewed
                </div>
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-forest)' }}>
                  {completedActivitiesCount} / {totalInteractiveCount}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                  Activities Completed
                </div>
              </div>
            </div>

            <p className="slide-reflection__thanks">{slide.closingText}</p>
          </div>
        </div>
      );
  }
}
