# Triumph of Anytown — Dealer Website v2

An optimized, mobile-first, fully responsive rebuild of [`nvs581/mockup-dealer-website`](https://github.com/nvs581/mockup-dealer-website).

## What Changed in v2

- **Mobile-first responsive architecture**: Built from the smallest viewport up (`< 640px` → `640px` → `768px` → `1024px+`) using CSS Grid, Flexbox, `clamp()` fluid typography, and dynamic viewport units (`dvh`/`svh`).
- **Zero external UI framework bloat**: Removed Bootstrap 5, jQuery 1.11, jQuery Migrate, Slick Carousel, and Font Awesome CDN dependencies.
- **Native web platform patterns**:
  - Swipeable mobile navigation drawer using native `<dialog>` + CSS scroll snap.
  - Accessible horizontal carousels (Featured Vehicles, Meet Our Team, Featured Reviews) using native CSS scroll snap, keyboard-focusable tracks, marker indicators, and `aria-live="polite"` status updates.
  - Inline SVG UI icons (zero icon-font network requests).
- **Performance & Core Web Vitals**:
  - `fetchpriority="high"` on the hero LCP image; `loading="lazy"` + `decoding="async"` on below-the-fold images.
  - Preconnected Google Fonts (`Work Sans` & `Teko`) in `<head>` instead of render-blocking CSS `@import`.
  - Fixed horizontal overflow issues and explicit `aspect-ratio` containers to prevent layout shift.

## Running Locally

Open `index.html` directly or serve the folder with any static server:

```bash
npx serve .
```
