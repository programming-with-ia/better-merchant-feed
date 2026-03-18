import type { GoogleProduct } from "../types/google-product";

const XML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escapeXml(value: string | number | boolean): string {
  return String(value).replace(/[&<>"']/g, (ch) => XML_ESCAPE_MAP[ch]);
}

export interface XmlOptions {
  title: string;
  link: string;
  description: string;
}

type Serializable =
  | string
  | number
  | boolean
  | null
  | undefined
  | Serializable[]
  | { [key: string]: Serializable };

/**
 * Recursively writes a value under a given g: key:
 *  - primitive  → <g:key>value</g:key>
 *  - array      → repeated <g:key> per element (empty arrays skipped)
 *  - object     → <g:key> with nested g: children (empty objects skipped)
 *  - null/undef → skipped
 */
function writeGTag(lines: string[], key: string, value: Serializable): void {
  if (value === null || value === undefined) return;

  if (Array.isArray(value)) {
    for (const item of value) {
      writeGTag(lines, key, item);
    }
    return;
  }

  if (typeof value === "object") {
    const entries = Object.entries(value).filter(
      ([, v]) => v !== null && v !== undefined,
    );
    if (entries.length === 0) return;

    lines.push(`<g:${key}>`);
    for (const [childKey, childValue] of entries) {
      writeGTag(lines, childKey, childValue);
    }
    lines.push(`</g:${key}>`);
    return;
  }

  lines.push(`<g:${key}>${escapeXml(value)}</g:${key}>`);
}

const REQUIRED_FIELDS = ["id", "title", "price", "link", "image_link"] as const;

function validateProducts(products: GoogleProduct[]): void {
  for (const product of products) {
    const missing = REQUIRED_FIELDS.filter(
      (field) =>
        product[field] === undefined ||
        product[field] === null ||
        product[field] === "",
    );

    if (missing.length > 0) {
      throw new Error(
        `Invalid product (id: ${product.id ?? "unknown"}): missing required fields: ${missing.join(", ")}`,
      );
    }
  }
}

export function generateGoogleMerchantXml(
  products: GoogleProduct[],
  options: XmlOptions,
): string {
  validateProducts(products);

  const lines: string[] = [];

  const tag = (name: string, value: string | number | boolean): void => {
    lines.push(`<${name}>${escapeXml(value)}</${name}>`);
  };

  lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  lines.push('<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">');
  lines.push("<channel>");
  tag("title", options.title);
  tag("link", options.link);
  tag("description", options.description);

  for (const product of products) {
    lines.push("<item>");

    // Standard RSS fields — no g: prefix
    tag("title", product.title);
    tag("link", product.link);
    tag("description", product.description);

    // Everything else — shape of the object drives the output
    const { title, link, description, ...rest } = product;
    for (const [key, value] of Object.entries(rest)) {
      writeGTag(lines, key, value as Serializable);
    }

    lines.push("</item>");
  }

  lines.push("</channel>");
  lines.push("</rss>");

  return lines.join("\n");
}
