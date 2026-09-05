import { App, SuggestModal } from "obsidian";

export interface SuggestionItem {
  label: string;
  sub?: string;
  keywords?: string[];
  onChoose: () => void;
}

export interface SwitcherOptions {
  /** 入力に応じて先頭へ差し込む候補（「〜を新規作成」など） */
  dynamicItem?: (query: string, filtered: SuggestionItem[]) => SuggestionItem | null;
  placeholder?: string;
  /** 入力が不正なときにエラーメッセージを返す。返した場合は候補を出さない。 */
  validate?: (query: string) => string | null;
}

export class Switcher extends SuggestModal<SuggestionItem> {
  private errorEl: HTMLElement | null = null;

  constructor(
    app: App,
    private items: SuggestionItem[],
    private options: SwitcherOptions = {}
  ) {
    super(app);
    this.limit = 1000;
    if (options.placeholder) this.setPlaceholder(options.placeholder);
  }

  getSuggestions(query: string): SuggestionItem[] {
    const trimmed = query.trim();
    const error = trimmed ? this.options.validate?.(trimmed) ?? null : null;
    this.showError(error);
    if (error) return [];

    const q = query.toLowerCase();
    const filtered = this.items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.keywords ?? []).some((k) => k.toLowerCase().includes(q))
    );
    if (this.options.dynamicItem && trimmed) {
      const extra = this.options.dynamicItem(trimmed, filtered);
      if (extra) return [extra, ...filtered];
    }
    return filtered;
  }

  renderSuggestion(item: SuggestionItem, el: HTMLElement): void {
    el.createEl("div", { text: item.label });
    if (item.sub) {
      el.createEl("small", { text: item.sub });
    }
  }

  onChooseSuggestion(item: SuggestionItem): void {
    item.onChoose();
  }

  onClose(): void {
    this.showError(null);
    super.onClose();
  }

  private showError(message: string | null): void {
    if (!message) {
      this.errorEl?.remove();
      this.errorEl = null;
      return;
    }
    if (!this.errorEl) {
      this.errorEl = createDiv();
      this.errorEl.style.color = "var(--text-error)";
      this.errorEl.style.padding = "var(--size-4-2) var(--size-4-3)";
      this.errorEl.style.fontSize = "var(--font-ui-small)";
      this.inputEl.parentElement?.insertAdjacentElement("afterend", this.errorEl);
    }
    this.errorEl.setText(message);
  }
}
