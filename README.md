# Luna

Luna is the Hrmnx Entertainment assistant and service-specific tutorial experience, provided by Archionary. Each Hrmnx service has its own Luna output, beginning with Luna for Clear.

## Current foundation

- A three-part, scroll-driven introduction for Clear.
- A searchable topic directory with recommended topics.
- Responsive layouts for desktop, tablet and mobile.
- Reduced-motion support and keyboard search shortcut.
- A reusable **Open Luna Tutorial** button stylesheet for use across Hrmnx services.

## Files

- `index.html` - Clear introduction and tutorial-library homepage.
- `styles.css` - Presentation, Clear visual identity and responsive styles.
- `app.js` - Scroll transitions, progress indicator and topic search.
- `favicon.svg` - Luna favicon.
- `luna-button.css` - Shared button style for tutorial links in Hrmnx services.

## Shared tutorial button

Include `luna-button.css` in a Hrmnx service and use the following markup. Replace the URL with the relevant published Luna tutorial.

```html
<link rel="stylesheet" href="https://luna.hrmnx.site/luna-button.css">

<a class="luna-tutorial-button"
   href="https://luna.hrmnx.site/clear/tutorials/example">
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9"/>
    <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/>
  </svg>
  Open Luna Tutorial
</a>
```

The URL above is an example route; tutorial pages will be implemented in a later stage. Until then, the homepage marks planned topics as coming soon.

## Presentation structure

1. **Introduction:** A quiet white Luna slide. No Archionary or service attribution in the corner.
2. **Clear welcome:** The presentation transitions into Clear's dark, metallic visual identity.
3. **Tutorial homepage:** Search and recommended topics. Archionary attribution appears here, on the final homepage slide.

## Development

This is currently a static front-end foundation. No tutorial CMS, account system, backend search index or published tutorial articles are connected yet.
