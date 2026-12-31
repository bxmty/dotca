import fs from "fs";
import path from "path";
import { parseFrontmatter } from "@/lib/parseFrontmatter";
import { DEFAULT_LEAD_MAGNET_ASSET_LABEL } from "@/lib/lead-magnet-labels";
import type {
  LeadMagnet,
  LeadMagnetAsset,
  LeadMagnetFrontmatter,
} from "@/types/leadMagnet";
import { isRecord } from "@/lib/isRecord";

/**
 * Lead magnets are content-as-code, mirroring content/blog. Their files live in
 * content/lead-magnets/assets — deliberately outside public/, so a PDF has no
 * static URL and can only be reached through the signed download route.
 */
const DEFAULT_CONTENT_DIR = path.join(process.cwd(), "content", "lead-magnets");

/**
 * Tests point the loader at fixture magnets with LEAD_MAGNET_CONTENT_DIR, so
 * no fake magnet has to live in content/ where the site would publish it. The
 * override is honored only under NODE_ENV=test: a stray variable on a deployed
 * container can never redirect what the site serves.
 */
function getContentDir(): string {
  const override = process.env.LEAD_MAGNET_CONTENT_DIR;
  return process.env.NODE_ENV === "test" && override
    ? override
    : DEFAULT_CONTENT_DIR;
}

/** Where a magnet's asset files live: assets/ inside the content directory. */
export function getLeadMagnetAssetsDir(): string {
  return path.join(getContentDir(), "assets");
}

// Same guard blog.ts uses against path traversal, kept case-sensitive so a
// slug maps to exactly one file on case-sensitive and case-insensitive disks.
const SLUG_PATTERN = /^[a-z0-9-]+$/;
// Asset files are joined onto the assets directory, so each must be a bare
// filename; lowercase for the same one-file-per-name reason as slugs.
const ASSET_FILE_PATTERN = /^[a-z0-9-]+\.(pdf|docx)$/;
const ASSET_CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

/** Content-Type for an asset filename the loader has already validated. */
export function getAssetContentType(file: string): string {
  return (
    ASSET_CONTENT_TYPES[path.extname(file).slice(1)] ??
    "application/octet-stream"
  );
}

export function isLeadMagnetSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug);
}

function isValidAssetList(
  assets: unknown,
): assets is [LeadMagnetAsset, ...LeadMagnetAsset[]] {
  if (!Array.isArray(assets) || assets.length === 0) return false;
  const entries: unknown[] = assets;
  const files = new Set<string>();
  for (const asset of entries) {
    if (
      !isRecord(asset) ||
      typeof asset.file !== "string" ||
      !ASSET_FILE_PATTERN.test(asset.file) ||
      typeof asset.label !== "string" ||
      asset.label === "" ||
      files.has(asset.file)
    ) {
      return false;
    }
    files.add(asset.file);
  }
  return true;
}

function parseLeadMagnet(slug: string): LeadMagnet | null {
  const filePath = path.join(getContentDir(), `${slug}.md`);
  try {
    const { data, content } = parseFrontmatter<Partial<LeadMagnetFrontmatter>>(
      fs.readFileSync(filePath, "utf8"),
    );

    if (
      !data.title ||
      !data.description ||
      !data.date ||
      !(data.assetFile || data.assetFiles)
    ) {
      console.warn(`Lead magnet ${slug} is missing required frontmatter`);
      return null;
    }

    if (data.assetFile && data.assetFiles) {
      console.warn(`Lead magnet ${slug} sets both assetFile and assetFiles`);
      return null;
    }

    const assets = data.assetFiles ?? [
      {
        file: data.assetFile,
        label: data.assetLabel ?? DEFAULT_LEAD_MAGNET_ASSET_LABEL,
      },
    ];
    if (!isValidAssetList(assets)) {
      console.warn(`Lead magnet ${slug} has an invalid asset file list`);
      return null;
    }

    const frontmatter: LeadMagnetFrontmatter = {
      title: data.title,
      description: data.description,
      date: String(data.date),
      published: data.published !== false,
      assets,
    };
    const assetLabel = data.assetFiles ? assets[0].label : data.assetLabel;
    if (assetLabel) frontmatter.assetLabel = assetLabel;
    if (data.relatedBlogSlug)
      frontmatter.relatedBlogSlug = data.relatedBlogSlug;

    return { frontmatter, content, slug };
  } catch (error) {
    // Unknown slugs are routine on a public route; only log real failures.
    if (!(isRecord(error) && error.code === "ENOENT")) {
      console.error(`Error parsing lead magnet ${slug}:`, error);
    }
    return null;
  }
}

/**
 * Get a published lead magnet by slug, or null when the slug is invalid,
 * the magnet doesn't exist, or it isn't published.
 */
export function getLeadMagnetBySlug(slug: string): LeadMagnet | null {
  if (!isLeadMagnetSlug(slug)) {
    return null;
  }

  const magnet = parseLeadMagnet(slug);
  return magnet?.frontmatter.published ? magnet : null;
}

/**
 * Get all published lead magnets, newest first.
 */
export function getAllLeadMagnets(): LeadMagnet[] {
  let files: string[];
  try {
    files = fs.readdirSync(getContentDir());
  } catch {
    console.warn("Lead magnet content directory not found");
    return [];
  }

  // Stryker disable next-line StringLiteral: with no suffix every name passes, and a non-.md name keeps its dot through basename and fails the slug pattern (a bare name, assets/, has no .md file to read)
  const isMarkdownFile = (file: string) => file.endsWith(".md");

  return (
    files
      // Stryker disable next-line MethodExpression: without the filter, non-.md names fail the slug pattern as above
      .filter(isMarkdownFile)
      .map((file) => getLeadMagnetBySlug(path.basename(file, ".md")))
      .filter((magnet): magnet is LeadMagnet => magnet !== null)
      .sort(
        (a, b) =>
          new Date(b.frontmatter.date).getTime() -
          new Date(a.frontmatter.date).getTime(),
      )
  );
}
