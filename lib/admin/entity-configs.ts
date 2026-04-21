// Field configs for every admin entity CRUD. Each config drives the list
// table and the edit form via shared <EntityTable> / <EntityForm> components.

export type FieldType =
  | "text"
  | "textarea"
  | "rich_text"
  | "url"
  | "number"
  | "date"
  | "checkbox"
  | "image_url"
  | "images"
  | "json"
  | "select"

export interface FieldDef {
  key: string
  label: string
  type: FieldType
  hint?: string
  required?: boolean
  options?: { value: string; label: string }[] // for select
  listColumn?: boolean // show in list table
  listLabel?: string // column label if different from label
}

export interface EntityConfig {
  table: string
  title: string
  singular: string
  // Natural display field used for delete confirms + page titles
  nameField: string
  // Fields shown in list table (in order)
  listFields: string[]
  // All editable fields
  fields: FieldDef[]
  // Default ORDER BY for list
  orderBy?: { column: string; ascending?: boolean }
}

const commonFlags: FieldDef[] = [
  {
    key: "is_published",
    label: "Published",
    type: "checkbox",
    hint: "Uncheck to hide from the public site.",
  },
  {
    key: "is_featured",
    label: "Featured",
    type: "checkbox",
    hint: "Featured items may be highlighted on the homepage.",
  },
  {
    key: "display_order",
    label: "Display order",
    type: "number",
    hint: "Lower values appear first.",
  },
]

const seoFields: FieldDef[] = [
  {
    key: "seo_title",
    label: "SEO title",
    type: "text",
    hint: "<title> tag override. 50–60 chars is ideal. Falls back to the row's name.",
  },
  {
    key: "seo_description",
    label: "SEO description",
    type: "textarea",
    hint: "<meta description>. 150–160 chars. Falls back to the summary.",
  },
  {
    key: "og_image_url",
    label: "Social card image",
    type: "image_url",
    hint: "1200×630 recommended. Used on Facebook/LinkedIn/Twitter shares.",
  },
  {
    key: "no_index",
    label: "Hide from search engines",
    type: "checkbox",
    hint: "Adds noindex meta tag. Use for drafts or internal-only pages.",
  },
]

export const ENTITY_CONFIGS: Record<string, EntityConfig> = {
  dining: {
    table: "dining_venues",
    title: "Dining venues",
    singular: "Dining venue",
    nameField: "name",
    listFields: ["name", "cuisine_type", "is_published"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      { key: "slug", label: "Slug", type: "text", required: true, hint: "URL slug (e.g. walkers-exchange)" },
      { key: "name", label: "Name", type: "text", required: true },
      { key: "short_description", label: "Summary", type: "rich_text", hint: "Short summary shown on cards and previews. HTML is stripped for plain-text contexts automatically." },
      { key: "description", label: "Long description", type: "rich_text" },
      { key: "cuisine_type", label: "Cuisine type", type: "text" },
      { key: "price_range", label: "Price range", type: "text", hint: "$, $$, $$$, $$$$" },
      { key: "dress_code", label: "Dress code", type: "text" },
      { key: "reservation_url", label: "Reservation URL", type: "url" },
      { key: "menu_url", label: "Menu URL", type: "url" },
      { key: "featured_image", label: "Featured image", type: "image_url" },
      { key: "hours", label: "Hours (JSON)", type: "json", hint: "e.g. {\"mon\":\"5pm-10pm\"}" },
      { key: "images", label: "Gallery", type: "images" },
      ...seoFields,
      ...commonFlags,
    ],
  },

  amenities: {
    table: "amenities",
    title: "Amenities",
    singular: "Amenity",
    nameField: "name",
    listFields: ["name", "category", "is_published"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      { key: "slug", label: "Slug", type: "text", required: true },
      { key: "name", label: "Name", type: "text", required: true },
      { key: "short_description", label: "Summary", type: "rich_text", hint: "Short summary shown on cards and previews. HTML is stripped for plain-text contexts automatically." },
      { key: "description", label: "Long description", type: "rich_text" },
      { key: "category", label: "Category", type: "text" },
      { key: "icon", label: "Icon name", type: "text", hint: "Lucide icon name, e.g. 'waves'." },
      { key: "location", label: "Location", type: "text" },
      { key: "featured_image", label: "Featured image", type: "image_url" },
      { key: "hours", label: "Hours (JSON)", type: "json" },
      { key: "images", label: "Gallery", type: "images" },
      ...seoFields,
      ...commonFlags,
    ],
  },

  experiences: {
    table: "experiences",
    title: "Experiences",
    singular: "Experience",
    nameField: "name",
    listFields: ["name", "category", "price_from", "is_published"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      { key: "slug", label: "Slug", type: "text", required: true },
      { key: "name", label: "Name", type: "text", required: true },
      { key: "short_description", label: "Summary", type: "rich_text", hint: "Short summary shown on cards and previews. HTML is stripped for plain-text contexts automatically." },
      { key: "description", label: "Long description", type: "rich_text" },
      { key: "category", label: "Category", type: "text" },
      { key: "duration", label: "Duration", type: "text" },
      { key: "price_from", label: "Starting price ($)", type: "number" },
      { key: "location", label: "Location", type: "text" },
      { key: "availability", label: "Availability", type: "text" },
      { key: "booking_url", label: "Booking URL", type: "url" },
      { key: "featured_image", label: "Featured image", type: "image_url" },
      { key: "images", label: "Gallery", type: "images" },
      ...seoFields,
      ...commonFlags,
    ],
  },

  offers: {
    table: "special_offers",
    title: "Special offers",
    singular: "Offer",
    nameField: "name",
    listFields: ["name", "promo_code", "valid_until", "is_published"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      { key: "slug", label: "Slug", type: "text", required: true },
      { key: "name", label: "Name", type: "text", required: true },
      { key: "short_description", label: "Summary", type: "rich_text", hint: "Short summary shown on cards and previews. HTML is stripped for plain-text contexts automatically." },
      { key: "description", label: "Long description", type: "rich_text" },
      {
        key: "discount_type",
        label: "Discount type",
        type: "select",
        options: [
          { value: "percentage", label: "Percentage (%)" },
          { value: "fixed", label: "Fixed amount ($)" },
          { value: "package", label: "Package inclusion" },
        ],
      },
      { key: "discount_value", label: "Discount value", type: "number" },
      { key: "promo_code", label: "Promo code", type: "text" },
      { key: "valid_from", label: "Valid from", type: "date" },
      { key: "valid_until", label: "Valid until", type: "date" },
      { key: "terms_conditions", label: "Terms & conditions", type: "rich_text" },
      { key: "booking_url", label: "Booking URL", type: "url" },
      { key: "featured_image", label: "Featured image", type: "image_url" },
      { key: "images", label: "Gallery", type: "images" },
      ...seoFields,
      ...commonFlags,
    ],
  },

  testimonials: {
    table: "testimonials",
    title: "Testimonials",
    singular: "Testimonial",
    nameField: "guest_name",
    listFields: ["guest_name", "guest_location", "rating", "is_published"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      { key: "guest_name", label: "Guest name", type: "text", required: true },
      { key: "guest_title", label: "Guest title", type: "text" },
      { key: "guest_location", label: "Guest location", type: "text" },
      { key: "content", label: "Testimonial content", type: "rich_text", required: true },
      { key: "rating", label: "Rating (1-5)", type: "number" },
      { key: "stay_date", label: "Stay date", type: "date" },
      { key: "room_type", label: "Room type", type: "text" },
      { key: "avatar_url", label: "Avatar image", type: "image_url" },
      ...seoFields,
      ...commonFlags,
    ],
  },

  faqs: {
    table: "faqs",
    title: "FAQs",
    singular: "FAQ",
    nameField: "question",
    listFields: ["question", "category", "is_published"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      { key: "question", label: "Question", type: "text", required: true },
      { key: "answer", label: "Answer", type: "rich_text", required: true },
      { key: "category", label: "Category", type: "text" },
      { key: "is_published", label: "Published", type: "checkbox" },
      { key: "display_order", label: "Display order", type: "number" },
    ],
  },

  meetings: {
    table: "meeting_spaces",
    title: "Meeting spaces",
    singular: "Meeting space",
    nameField: "name",
    listFields: ["name", "capacity_max", "square_feet", "is_published"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      { key: "slug", label: "Slug", type: "text", required: true },
      { key: "name", label: "Name", type: "text", required: true },
      { key: "short_description", label: "Summary", type: "rich_text", hint: "Short summary shown on cards and previews. HTML is stripped for plain-text contexts automatically." },
      { key: "description", label: "Long description", type: "rich_text" },
      { key: "capacity_min", label: "Minimum capacity", type: "number" },
      { key: "capacity_max", label: "Maximum capacity", type: "number" },
      { key: "square_feet", label: "Square feet", type: "number" },
      { key: "setup_options", label: "Setup options (JSON)", type: "json", hint: "Array of { name, capacity }" },
      { key: "amenities", label: "Features list (JSON array of strings)", type: "json" },
      { key: "featured_image", label: "Featured image", type: "image_url" },
      { key: "floor_plan_image", label: "Floor plan image", type: "image_url" },
      { key: "images", label: "Gallery", type: "images" },
      ...seoFields,
      ...commonFlags,
    ],
  },

  inbox: {
    table: "form_submissions",
    title: "Form submissions",
    singular: "Submission",
    nameField: "email",
    listFields: ["form_type", "name", "email", "is_read"],
    orderBy: { column: "created_at", ascending: false },
    fields: [
      {
        key: "form_type",
        label: "Form type",
        type: "select",
        options: [
          { value: "contact", label: "Contact form" },
          { value: "meetings_rfp", label: "Meetings RFP" },
          { value: "wedding_rfp", label: "Wedding RFP" },
          { value: "newsletter", label: "Newsletter subscription" },
          { value: "careers", label: "Careers / Job inquiry" },
          { value: "custom", label: "Custom" },
        ],
      },
      { key: "name", label: "Name", type: "text" },
      { key: "email", label: "Email", type: "text" },
      { key: "phone", label: "Phone", type: "text" },
      { key: "company", label: "Company", type: "text" },
      { key: "message", label: "Message", type: "textarea" },
      { key: "data", label: "Extra fields (JSON)", type: "json" },
      { key: "page_path", label: "Submitted from", type: "text" },
      { key: "is_read", label: "Read", type: "checkbox" },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "new", label: "New" },
          { value: "in_progress", label: "In progress" },
          { value: "resolved", label: "Resolved" },
          { value: "spam", label: "Spam" },
        ],
      },
    ],
  },

  reservations: {
    table: "reservations",
    title: "Reservations",
    singular: "Reservation",
    nameField: "guest_name",
    listFields: ["guest_name", "guest_email", "check_in", "check_out", "status"],
    orderBy: { column: "created_at", ascending: false },
    fields: [
      { key: "guest_name", label: "Guest name", type: "text" },
      { key: "guest_email", label: "Guest email", type: "text" },
      { key: "guest_phone", label: "Guest phone", type: "text" },
      { key: "check_in", label: "Check-in", type: "date" },
      { key: "check_out", label: "Check-out", type: "date" },
      { key: "adults", label: "Adults", type: "number" },
      { key: "children", label: "Children", type: "number" },
      { key: "room_slug", label: "Room slug (if any)", type: "text" },
      { key: "promo_code", label: "Promo code", type: "text" },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "initiated", label: "Initiated (click-through logged)" },
          { value: "confirmed", label: "Confirmed (Synxis reference received)" },
          { value: "cancelled", label: "Cancelled" },
          { value: "no_show", label: "No-show" },
        ],
      },
      { key: "synxis_confirmation", label: "Synxis confirmation #", type: "text" },
      { key: "source", label: "Source", type: "text", hint: "e.g. synxis_deeplink, mcp_ai, manual" },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },

  lightboxes: {
    table: "lightboxes",
    title: "Lightboxes",
    singular: "Lightbox",
    nameField: "name",
    listFields: ["name", "template", "trigger_type", "is_published"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      { key: "name", label: "Name (admin only)", type: "text", required: true },
      {
        key: "template",
        label: "Template",
        type: "select",
        required: true,
        options: [
          { value: "classic", label: "Classic — centered modal with heading + body + CTA" },
          { value: "split", label: "Split — image on one side, copy on the other" },
          { value: "video", label: "Video — large video with overlaid CTA" },
          { value: "newsletter", label: "Newsletter — email capture" },
        ],
      },
      {
        key: "trigger_type",
        label: "Trigger",
        type: "select",
        required: true,
        options: [
          { value: "page_load", label: "Page load (after delay)" },
          { value: "exit_intent", label: "Exit intent (mouse leaves viewport)" },
          { value: "scroll_percent", label: "Scroll depth (% of page)" },
          { value: "manual", label: "Manual only (triggered by code)" },
        ],
      },
      {
        key: "trigger_value",
        label: "Trigger value",
        type: "number",
        hint: "For page_load: delay in seconds. For scroll_percent: 0–100. Ignored for other triggers.",
      },
      {
        key: "pages_include",
        label: "Pages to show on (JSON array of paths)",
        type: "json",
        hint: 'e.g. ["/", "/rooms"] — empty means ALL pages.',
      },
      {
        key: "pages_exclude",
        label: "Pages to hide on (JSON array of paths)",
        type: "json",
        hint: 'e.g. ["/booking"] — never shown on these paths.',
      },
      {
        key: "show_once",
        label: "Show only once per visitor",
        type: "checkbox",
        hint: "Uses localStorage to dismiss permanently after first close.",
      },
      { key: "heading", label: "Heading", type: "text" },
      { key: "body", label: "Body", type: "rich_text" },
      { key: "image_url", label: "Image", type: "image_url" },
      { key: "video_url", label: "Video (MP4/WebM or YouTube/Vimeo URL)", type: "text" },
      { key: "cta_text", label: "Primary button text", type: "text" },
      { key: "cta_url", label: "Primary button URL", type: "url" },
      { key: "secondary_cta_text", label: "Secondary button text", type: "text" },
      { key: "secondary_cta_url", label: "Secondary button URL", type: "url" },
      { key: "background_color", label: "Background color", type: "text", hint: "#RRGGBB. Leave blank for default." },
      { key: "text_color", label: "Text color", type: "text", hint: "#RRGGBB. Leave blank for default." },
      {
        key: "is_published",
        label: "Active",
        type: "checkbox",
        hint: "Only active lightboxes are shown on the public site.",
      },
      {
        key: "display_order",
        label: "Priority",
        type: "number",
        hint: "Lower = higher priority when multiple lightboxes match the current page.",
      },
    ],
  },

  navigation: {
    table: "nav_items",
    title: "Navigation",
    singular: "Nav item",
    nameField: "label",
    listFields: ["menu", "label", "href", "display_order", "is_visible"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      {
        key: "menu",
        label: "Menu",
        type: "select",
        required: true,
        options: [
          { value: "header", label: "Header (primary nav)" },
          { value: "footer_stay", label: "Footer — Stay column" },
          { value: "footer_dine", label: "Footer — Dine column" },
          { value: "footer_events", label: "Footer — Events column" },
          { value: "footer_about", label: "Footer — About column" },
        ],
      },
      { key: "label", label: "Label", type: "text", required: true },
      { key: "href", label: "Link URL", type: "text", required: true, hint: "Internal path like /rooms, or a full URL for external links." },
      {
        key: "open_in_new_tab",
        label: "Open in new tab",
        type: "checkbox",
        hint: "Usually on for external links.",
      },
      {
        key: "is_visible",
        label: "Visible",
        type: "checkbox",
        hint: "Hide without deleting.",
      },
      {
        key: "display_order",
        label: "Display order",
        type: "number",
        hint: "Lower values appear first within the same menu.",
      },
    ],
  },

  weddings: {
    table: "wedding_packages",
    title: "Wedding packages",
    singular: "Wedding package",
    nameField: "name",
    listFields: ["name", "price_from", "guest_count_max", "is_published"],
    orderBy: { column: "display_order", ascending: true },
    fields: [
      { key: "slug", label: "Slug", type: "text", required: true },
      { key: "name", label: "Name", type: "text", required: true },
      { key: "short_description", label: "Summary", type: "rich_text", hint: "Short summary shown on cards and previews. HTML is stripped for plain-text contexts automatically." },
      { key: "description", label: "Long description", type: "rich_text" },
      { key: "price_from", label: "Starting price ($)", type: "number" },
      { key: "guest_count_min", label: "Minimum guests", type: "number" },
      { key: "guest_count_max", label: "Maximum guests", type: "number" },
      { key: "includes", label: "Package includes (JSON array)", type: "json" },
      { key: "venues", label: "Venues (JSON array)", type: "json" },
      { key: "featured_image", label: "Featured image", type: "image_url" },
      { key: "images", label: "Gallery", type: "images" },
      ...seoFields,
      ...commonFlags,
    ],
  },
}

export function getEntityConfig(key: string): EntityConfig | null {
  return ENTITY_CONFIGS[key] || null
}
