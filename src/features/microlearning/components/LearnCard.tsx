import { useContext } from 'react';
import type { MicroLearnCard } from '@/lib/domain';

import { ActionButton } from './ActionButton';
import { CardFrame } from './CardFrame';
import { InlineText } from './InlineText';
import { MicroContentLanguage } from './MicroContentLanguage';
import { KanbanBoard } from './KanbanBoard';
import { TeachingVisual } from './TeachingVisual';

/**
 * One bounded idea and, where the idea is code, a tiny example. A Learn card
 * is never assessed: it has no answer, no check and no retry. It ends in a
 * bridge that names the practice that follows, shown where the other cards
 * show their feedback. A line break in the idea starts a new paragraph.
 */
export function LearnCard({
  card,
  nextLabel,
  onNext,
}: {
  card: MicroLearnCard;
  nextLabel: string;
  onNext: () => void;
}) {
  const contentLang = useContext(MicroContentLanguage);

  return (
    <CardFrame
      action={<ActionButton label={nextLabel} onPress={onNext} ready />}
      contentLang={contentLang}
      feedback={{ state: 'bridge', message: card.bridge }}
      kindLabel="Lær"
      prompt={
        <>
          {card.idea.split('\n').map((paragraph, index) => (
            <p className="micro-card__text" key={index}>
              <InlineText text={paragraph} />
            </p>
          ))}
          {card.board ? <KanbanBoard board={card.board} /> : null}
          {card.visual ? <TeachingVisual visual={card.visual} /> : null}
          {card.definitions?.map((entry) => (
            <p className="micro-card__text" key={entry.term}>
              <strong>{entry.term}:</strong> <InlineText text={entry.text} />
            </p>
          ))}
          {card.example === undefined ? null : (
            <figure className="micro-code">
              <pre>
                <code>{card.example.code}</code>
              </pre>
              <figcaption>
                <InlineText text={card.example.note} />
              </figcaption>
            </figure>
          )}
        </>
      }
      title={card.title}
    />
  );
}
