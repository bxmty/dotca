import { load } from "js-yaml";

// No trailing `$`: the greedy last group already runs to the end of the file.
const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)/;

export interface ParsedFrontmatter<T extends object> {
  data: T;
  content: string;
}

export function parseFrontmatter<T extends object = Record<string, unknown>>(
  fileContents: string,
): ParsedFrontmatter<T> {
  const match = fileContents.match(FRONTMATTER_PATTERN);

  if (!match) {
    return { data: {} as T, content: fileContents };
  }

  const [, yaml = "", content = ""] = match;
  const parsedData = load(yaml);
  const data =
    parsedData !== null && typeof parsedData === "object"
      ? (parsedData as T)
      : ({} as T);

  return { data, content };
}
