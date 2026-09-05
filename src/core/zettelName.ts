/**
 * ノート名に使えない文字。
 * Obsidian がファイル名に禁止している文字と同じもの。
 * "/" はモード配下をフラットに保つ設計方針からも許容しない。
 */
export const INVALID_NAME_CHARS = ["/", "\\", ":", "*", "?", '"', "<", ">", "|"];

export type ZettelNameError =
  | { kind: "empty" }
  | { kind: "invalidChars"; chars: string[] };

export function validateZettelName(name: string): ZettelNameError | null {
  const trimmed = name.trim();
  if (trimmed === "") return { kind: "empty" };

  const chars = INVALID_NAME_CHARS.filter((c) => trimmed.includes(c));
  if (chars.length > 0) return { kind: "invalidChars", chars };

  return null;
}
