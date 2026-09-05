import { MetadataCache as ObsidianMC } from "obsidian";
import { MetadataCache } from "../core/metadataCache";

export class ObsidianMetadataCache implements MetadataCache {
  constructor(private cache: ObsidianMC) {}

  getIds(dirPath: string): string[] {
    return this.getFrontmatterValues(dirPath, "zkid");
  }

  getAliases(dirPath: string): string[] {
    return this.getFrontmatterValues(dirPath, "aliases").flat();
  }

  getAliasesOf(filePath: string): string[] {
    return this.getFileFrontmatterValues(filePath, "aliases");
  }

  getForwardLinks(filePath: string): string[] {
    return Object.keys(this.cache.resolvedLinks[filePath] ?? {});
  }

  getBacklinks(filePath: string): string[] {
    return Object.entries(this.cache.resolvedLinks)
      .filter(([_, links]) => filePath in links)
      .map(([src]) => src);
  }

  resolveLink(linkText: string, sourcePath: string): string | null {
    return this.cache.getFirstLinkpathDest(linkText, sourcePath)?.path ?? null;
  }

  private getFrontmatterValues(dirPath: string, key: string): string[] {
    const results: string[] = [];
    const files = Object.keys(this.cache.resolvedLinks);
    for (const path of files) {
      if (!path.startsWith(dirPath + "/")) continue;
      results.push(...this.getFileFrontmatterValues(path, key));
    }
    return results;
  }

  private getFileFrontmatterValues(filePath: string, key: string): string[] {
    const val = this.cache.getCache(filePath)?.frontmatter?.[key];
    if (Array.isArray(val)) return val.flat(Infinity).filter((v): v is string => typeof v === "string");
    if (typeof val === "string") return [val];
    return [];
  }
}
