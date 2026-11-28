// Site title and description are edited at /admin (src/data/site.json).
import site from "./data/site.json";

// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = site.seoTitle;
export const SITE_DESCRIPTION = site.seoDescription;
export const GENERATE_SLUG_FROM_TITLE = true
export const TRANSITION_API = true