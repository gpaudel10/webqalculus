# Contributing to the Qalculus Labs website

## Keep claims precise

Before changing a status from research or development to verified, confirm that current runtime evidence supports the exact public statement. Do not infer production readiness from a design document, local mockup, or partial implementation.

Keep unpublished research topics at the domain level unless they have been approved for public release.

## Write plainly

- Prefer short, direct sentences.
- Avoid exaggerated phrases such as “revolutionary,” “cutting edge,” or “next generation.”
- Explain abbreviations the first time they appear.
- Keep important supporting text at a readable size. Small uppercase text should be reserved for short labels.

## Validate changes

Run the static package check:

```powershell
python -B scripts/security_check.py
python -B scripts/package_site.py --output dist/validation
```

Then serve the package:

```powershell
python -m http.server 3000 --directory dist/validation
```

Check the homepage, contact form, footer links, public documents, desktop layout, and mobile layout.

If files under `assets/js`, external fonts, or form behaviour change, review both `_headers` and `nginx.conf` so the Content Security Policy continues to match the site.
