/** Reading speed behind a post's read time */
export const WORDS_PER_MINUTE = 200;

/** How many posts the Recent Posts strip shows */
export const RECENT_POST_COUNT = 2;

export const MAX_NAME_LENGTH = 100;
/** The longest address a mail server must accept (RFC 5321) */
export const MAX_EMAIL_LENGTH = 254;
export const MAX_MESSAGE_LENGTH = 5000;

// A local part, an @, and a domain of two or more dot-separated labels, each
// starting and ending with a letter or digit and at most 63 characters long
export const EMAIL_PATTERN =
	/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

/**
 * The largest request body the contact function reads. JSON writes a control
 * character as six bytes, so this leaves room for the longest valid message
 * in the worst case.
 */
export const MAX_CONTACT_BODY_BYTES = 32_768;

/** How long the function waits on the mail server for any one step: connecting, the greeting or a reply */
export const SMTP_TIMEOUT_MS = 10_000;

/**
 * How long the function gives the whole send before it gives up. Each step has
 * its own limit above, but a slow server could take that long at every step.
 */
export const SMTP_DEADLINE_MS = 20_000;

/** How long the form waits for the function: longer than the whole send, so the visitor hears the function's own answer */
export const CONTACT_TIMEOUT_MS = 30_000;

/**
 * How long "Link copied" stays beside the Share button: it is news that can be
 * missed. An error is not, so it stays until the reader clicks again.
 */
export const COPIED_MS = 5000;
