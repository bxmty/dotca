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
  const [, yaml = "", content = ""] = match ?? [];
  const parsedData = match ? load(yaml) : null;
  const data =
    parsedData !== null && typeof parsedData === "object" ? parsedData : {};

  return {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- T is the caller's claim about its own content files; callers check the fields they need
    data: data as T,
    content: match ? content : fileContents,
  };
}
