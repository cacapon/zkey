import { describe, it, expect } from "vitest";
import { validateZettelName } from "../../src/core/zettelName";

describe("validateZettelName", () => {
  it("通常のノート名はエラーにならない", () => {
    expect(validateZettelName("テストノート")).toBeNull();
    expect(validateZettelName("2026-09-05")).toBeNull();
    expect(validateZettelName("note (1)")).toBeNull();
  });

  it("空文字・空白のみはemptyを返す", () => {
    expect(validateZettelName("")).toEqual({ kind: "empty" });
    expect(validateZettelName("   ")).toEqual({ kind: "empty" });
  });

  it("スラッシュを含む日付入力を弾く", () => {
    expect(validateZettelName("2026/09/05")).toEqual({
      kind: "invalidChars",
      chars: ["/"],
    });
  });

  it("Obsidianが禁止する文字を弾く", () => {
    for (const c of ["/", "\\", ":", "*", "?", '"', "<", ">", "|"]) {
      expect(validateZettelName(`note${c}name`)).toEqual({
        kind: "invalidChars",
        chars: [c],
      });
    }
  });

  it("複数の無効文字は重複なくまとめて返す", () => {
    expect(validateZettelName("a/b/c:d")).toEqual({
      kind: "invalidChars",
      chars: ["/", ":"],
    });
  });

  it("前後の空白は無視して判定する", () => {
    expect(validateZettelName("  ノート  ")).toBeNull();
  });
});
