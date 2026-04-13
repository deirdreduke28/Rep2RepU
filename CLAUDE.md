# Rep2RepU / RepU

A static landing page for **RepU** — a legal sidekick for content creators navigating brand deal contracts.

## Project Overview

RepU helps creators:
- Scan contracts and get plain-English summaries
- Spot red-flag clauses (e.g. unlimited usage rights, vague payment terms)
- Build fair contracts with a contract builder
- Access real legal chat support

Target audience: social media creators and influencers managing brand partnerships.

## Repository Structure

```
Rep2RepU/
├── index.html   # Main landing page (single-page site)
└── style.css    # Stylesheet (referenced but not yet present)
```

## Development

This is a static HTML site — no build system or dependencies required.

**To preview locally:**
```bash
# Open directly in a browser
open index.html

# Or serve with any static file server
python3 -m http.server 8000
# then visit http://localhost:8000
```

Note: `style.css` is referenced by `index.html` but does not yet exist. The page will render without styling until it is added.

## Conventions

- Keep the site as a single `index.html` + `style.css` unless there is a clear reason to add more files.
- Use semantic HTML elements (`header`, `section`, `footer`, etc.).
- Pricing is in Euros (€). Do not change the currency without explicit instruction.
- Contact email: hello@repuapp.io | Social: @Rep2RepU

## Deployment

No CI/CD configured. The site is intended for static hosting (e.g. GitHub Pages, Netlify, Vercel).
