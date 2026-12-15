import { createContext } from 'react';

/** The language of everything the Mikroøkt shell itself says. */
export const shellLanguage = 'nb';

/**
 * The language the active programme's card content is written in, when it
 * is not the shell's (`en` for CS50x). Cards mark their content with it so
 * assistive technology reads each part in its own language. Undefined (as for
 * Programvareutvikling): the content is Norwegian and inherits the shell's.
 */
export const MicroContentLanguage = createContext<string | undefined>(
  undefined,
);
