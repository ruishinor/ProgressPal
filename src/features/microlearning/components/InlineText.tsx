import { Fragment } from 'react';

/**
 * Card prose with code set apart: text between backticks (`strlen`) renders
 * as `<code>`. Used for prose fields only (ideas, notes, hints, explanations,
 * feedback, takeaways); titles and answer labels stay plain text, because they
 * are accessible names the learner acts on. A lone backtick renders as is.
 */
export function InlineText({ text }: { text: string }) {
  const parts = text.split('`');

  if (parts.length < 3 || parts.length % 2 === 0) {
    return <>{text}</>;
  }
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <code className="micro-inline-code" key={index}>
            {part}
          </code>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}
