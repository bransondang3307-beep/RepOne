/**
 * The app's single brand configuration (ADR 0006, RO-024).
 *
 * The product name is a temporary development name. Every user-facing name is read from here, so a display
 * rename is a one-file change to `brand.json`. The data lives in JSON because Expo's `app.config.ts` loader runs in
 * plain Node and cannot import TypeScript modules; this file gives the app a typed view of the same data.
 * Identifiers (`slug`, `scheme`, the database file, package names) are deliberately not here and do not change
 * with a display rename (ADR 0006 Decision 5).
 */
import data from './brand.json';

export interface Brand {
  /** The installed app's display name and the product name in user-facing text. */
  readonly displayName: string;
  /** A short form for tight spaces (home-screen label, notifications). */
  readonly shortName: string;
}

export const brand: Brand = Object.freeze({ displayName: data.displayName, shortName: data.shortName });
