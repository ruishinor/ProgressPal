import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { InlineText } from '@/features/microlearning/components/InlineText';

/** What a prose field renders: code marks become code, nothing else does. */
function rendered(text: string) {
  const { container } = render(
    <p>
      <InlineText text={text} />
    </p>,
  );
  const paragraph = container.querySelector('p')!;

  return {
    code: [...paragraph.querySelectorAll('code')].map((el) => el.textContent),
    text: paragraph.textContent,
  };
}

describe('InlineText', () => {
  it('sets each marked span apart as code and drops the marks', () => {
    expect(rendered('`strlen` counts bytes before `\\0`.')).toEqual({
      code: ['strlen', '\\0'],
      text: 'strlen counts bytes before \\0.',
    });
  });

  it('leaves text without marks, or with an unpaired mark, exactly as written', () => {
    expect(rendered('No code here.')).toEqual({
      code: [],
      text: 'No code here.',
    });
    expect(rendered('A lone ` stays.')).toEqual({
      code: [],
      text: 'A lone ` stays.',
    });
    expect(rendered('`a` and `b')).toEqual({ code: [], text: '`a` and `b' });
  });
});
