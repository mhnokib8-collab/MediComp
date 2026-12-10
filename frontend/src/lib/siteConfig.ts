/**
 * Public site configuration and clearly identified owner placeholders.
 * Never store secrets or server-only credentials in this module.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://medicomp-nine.vercel.app'
).replace(/\/+$/, '');

export const SITE_NAME = 'MediCompare BD';

export const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;

/**
 * Owner-supplied public contact details.
 * If not configured via environment variables, UI surfaces display an explicit
 * placeholder notice rather than fabricated contact information.
 */
export const OWNER_CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null;

export const OWNER_ENTITY_NAME =
  process.env.NEXT_PUBLIC_ENTITY_NAME?.trim() || SITE_NAME;
