import { GoogleProduct } from "../types/google-product";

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

export function generateGoogleMerchantXml(
  products: GoogleProduct[],
  options: XmlOptions,
): string {
  const lines: string[] = [];

  const tag = (name: string, value: string | number | boolean): void => {
    lines.push(`<${name}>${escapeXml(value)}</${name}>`);
  };

  const gVal = (key: string, value: string | number | boolean): void =>
    tag(`g:${key}`, value);

  const gOpen = (key: string): void => {
    lines.push(`<g:${key}>`);
  };
  const gClose = (key: string): void => {
    lines.push(`</g:${key}>`);
  };

  const pushIfPresent = (
    product: GoogleProduct,
    key: keyof GoogleProduct,
  ): void => {
    const value = product[key];
    if (value !== undefined && value !== null && !Array.isArray(value)) {
      gVal(key, value as string | number | boolean);
    }
  };

  // Header
  lines.push('<?xml version="1.0"?>');
  lines.push('<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">');
  lines.push("<channel>");
  tag("title", options.title);
  tag("link", options.link);
  tag("description", options.description);

  for (const product of products) {
    lines.push("<item>");

    // Standard RSS fields
    tag("title", product.title);
    tag("link", product.link);
    tag("description", product.description);

    // Core Google fields
    const scalarFields: (keyof GoogleProduct)[] = [
      "id",
      "image_link",
      "availability",
      "price",
      "condition",
      "brand",
      "gtin",
      "mpn",
      "identifier_exists",
      "google_product_category",
      "product_type",
      "item_group_id",
      "color",
      "size",
      "gender",
      "age_group",
      "material",
      "pattern",
      "availability_date",
      "expiration_date",
      "sale_price",
      "sale_price_effective_date",
      "ads_redirect",
      "multipack",
      "is_bundle",
      "unit_pricing_measure",
      "unit_pricing_base_measure",
      "mobile_link",
    ];

    for (const field of scalarFields) {
      pushIfPresent(product, field);
    }

    // Additional images
    for (const img of product.additional_image_link ?? []) {
      gVal("additional_image_link", img);
    }

    // Shipping
    for (const s of product.shipping ?? []) {
      gOpen("shipping");
      gVal("country", s.country);
      gVal("service", s.service);
      gVal("price", s.price);
      gClose("shipping");
    }

    // Tax
    for (const t of product.tax ?? []) {
      gOpen("tax");
      gVal("country", t.country);
      if (t.region) gVal("region", t.region);
      gVal("rate", t.rate);
      if (t.tax_ship) gVal("tax_ship", t.tax_ship);
      gClose("tax");
    }

    // Custom labels (0–4)
    for (let i = 0; i <= 4; i++) {
      pushIfPresent(product, `custom_label_${i}` as keyof GoogleProduct);
    }

    lines.push("</item>");
  }

  lines.push("</channel>");
  lines.push("</rss>");

  return lines.join("\n");
}
