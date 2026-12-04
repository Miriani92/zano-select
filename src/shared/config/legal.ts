import type { Language } from '@/shared/i18n';

// Where the pages built by `docs/legal/build.mjs` are hosted. Must match the
// deployed address.
const LEGAL_BASE_URL = 'https://zano-outlet.expo.app';

export type LegalDocument = 'privacy' | 'terms';

export function legalUrl(document: LegalDocument, language: Language) {
  return `${LEGAL_BASE_URL}/${document}-${language}.html`;
}
