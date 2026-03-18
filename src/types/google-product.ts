// ===== Enums / Literals =====

export type Availability =
  | 'in stock'
  | 'out of stock'
  | 'preorder'
  | 'backorder';

export type Condition = 'new' | 'used' | 'refurbished';

export type Gender = 'male' | 'female' | 'unisex';

export type AgeGroup = 'newborn' | 'infant' | 'toddler' | 'kids' | 'adult';

// ===== Sub-types =====

export interface Shipping {
  /** ISO country code (e.g., "US", "PK") */
  country: string;

  /** Shipping service name (e.g., "Standard", "Express") */
  service: string;

  /** Format: "19.99 USD" */
  price: string;
}

export interface Tax {
  /** ISO country code */
  country: string;

  /** Region/state (optional) */
  region?: string;

  /** Tax percentage (0–100) */
  rate: number;

  /** Whether shipping is taxed */
  tax_ship?: 'yes' | 'no';
}

// ===== Main Product =====

/**
 * Interface representing a Google Merchant Center Product.
 * @see https://support.google.com/merchants/answer/7052112
 */
export interface GoogleProduct {
  /** Unique product ID (SKU recommended) */
  id: string;

  /** Product title (max ~150 chars recommended) */
  title: string;

  /** Product description (plain text, no HTML ideally) */
  description: string;

  /** Full product URL (must be accessible) */
  link: string;

  /** Main product image (required) */
  image_link: string;

  /** Stock status */
  availability: Availability;

  /**
   * Product price
   * Format: "<number> <CURRENCY>"
   * Examples:
   * - "19.99 USD"
   * - "2999.00 PKR"
   *
   * Rules:
   * - Must include currency (ISO 4217)
   * - Use dot for decimals
   * - No commas ("1,000" ❌)
   */
  price: string;

  /** Product condition */
  condition: Condition;

  // ===== Important identifiers =====

  /** Brand name (required for most products) */
  brand?: string;

  /** Global Trade Item Number (barcode) */
  gtin?: string;

  /** Manufacturer Part Number */
  mpn?: string;

  /**
   * Set to "no" if product has no GTIN/MPN/brand
   * Example: custom handmade items
   */
  identifier_exists?: 'yes' | 'no';

  // ===== Categories =====

  /**
   * Google-defined category
   * Example:
   * "Apparel & Accessories > Clothing > Shirts & Tops"
   */
  google_product_category?: string;

  /**
   * Your internal category
   * Example:
   * "Men > Clothing > T-Shirts"
   */
  product_type?: string;

  // ===== Variants =====

  /** Group ID for variants (same product, different size/color) */
  item_group_id?: string;

  color?: string;
  size?: string;

  gender?: Gender;
  age_group?: AgeGroup;

  material?: string;
  pattern?: string;

  // ===== Dates =====

  /**
   * When product becomes available
   * Format: ISO 8601
   * Example: "2026-03-17T00:00:00"
   */
  availability_date?: string;

  /**
   * When product expires
   */
  expiration_date?: string;

  // ===== Pricing =====

  /**
   * Discounted price
   * Same format as price
   * Example: "14.99 USD"
   */
  sale_price?: string;

  /**
   * Sale time range
   * Format: "start/end"
   * Example:
   * "2026-03-17T00:00:00/2026-03-20T23:59:59"
   */
  sale_price_effective_date?: string;

  // ===== Shipping / Tax =====

  shipping?: Shipping[];
  tax?: Tax[];

  // ===== Images =====

  /**
   * Additional images (array)
   */
  additional_image_link?: string[];

  // ===== Ads =====

  /**
   * Custom labels for campaign grouping
   * Example:
   * - "high_margin"
   * - "summer_sale"
   */
  custom_label_0?: string;
  custom_label_1?: string;
  custom_label_2?: string;
  custom_label_3?: string;
  custom_label_4?: string;

  // ===== Misc =====

  /** Redirect URL for ads tracking */
  ads_redirect?: string;

  /** Number of items in a multipack */
  multipack?: number;

  /** Whether product is a bundle */
  is_bundle?: 'yes' | 'no';

  /** Unit pricing (EU mostly) */
  unit_pricing_measure?: string;
  unit_pricing_base_measure?: string;

  /** Mobile-specific URL */
  mobile_link?: string;
}
