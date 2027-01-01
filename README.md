# Qalculus Labs website

This is the public website of Qalculus Labs. It is a small static site made of HTML, CSS and a few short JavaScript files, with no build step and no backend.

**Live site:** [qalculuslabs.vercel.app](https://qalculuslabs.vercel.app/)

## Current status

Last updated on 1 January 2027.

- The website is finished for now and live on Vercel.
- `main` and `dev_branch` hold the same files.
- The homepage presents four parts: Qalculus Data System, Qalculus AI System, Qalculus Research and Qalculus Quantum. Nine longer pages are in `documents/`.
- The pages were tested in Chrome and Edge at simulated phone, tablet and laptop sizes, from 320 to 2560 px wide. Safari and real phones have not been tested.
- The security settings were reviewed by us. Nobody independent has tested them.

### Still open

- **Domain:** the site runs on its Vercel address for now. The homepage, `documents/security.html`, `sitemap.xml`, `robots.txt` and `security.txt` already name `qalculus.info`. Connect that domain in Vercel, or change those addresses to the one you use.
- **Real devices:** open the live site on an iPhone and an Android phone.
- **Descriptions:** the words about the four parts may be updated as the work moves on.

## Publish a change

Vercel publishes `main`. A push to `main` updates the live site by itself, usually within a minute.

1. Make the change on `dev_branch` and look at it locally.
2. Run `python -B scripts/security_check.py`.
3. If you changed a CSS or JavaScript file, raise the `?v=` number wherever that file is loaded. For `base.css`, `home.css` or `documents.css`, raise it in `assets/css/main.css`, and raise the number of `main.css` in every HTML page. Otherwise visitors may keep the old file.
4. Commit and push `dev_branch`.
5. Merge it into `main` and push `main`. The two branches began with separate histories, so use a normal merge and never a force push.

If the live site doesn't change, check in Vercel under **Settings > Git** that this repository is connected and that the production branch is `main`. Then use **Deployments > Create Deployment** with `main`. **Redeploy** only builds the old version again.

Commit messages start with `ADDED:` or `MODIFIED:`.

## Design decisions

- Keep it simple, natural and human, with warm and honest sentences for researchers, engineers and scientists.
- Use few boxes, and no numbered 01 / 02 / 03 sections.
- Keep the mountain on the first page. The ridge is also a made-up series of numbers: `ridge.js` draws it and runs a simple peak finder, a rolling average and an outlier check on it.
- The figures always move, on every device, even when it asks for reduced motion. There is no play or pause button. `stage.js` runs the clock, and `pipeline.js`, `waves.js` and `motion.js` draw the other figures. All of them compute what they show.
- The homepage menu stays at the top while scrolling. If its height changes, change `scroll-padding-top` in `home.css` too, so that links still stop just below it.
- Quantum means the quantum playground. AI means the mathematics problem solver and the agents that find, check and validate proofs.
- The joint research platform is a plan, so the site describes it as one.
- The fonts, Schibsted Grotesk for headings and Inter for text, are served from this repository.

## Run locally

From the repository root:

```powershell
python -m http.server 3000
```

Open [http://localhost:3000](http://localhost:3000). Stop the server with `Ctrl+C`.

## Run with Docker

Start Docker Desktop, then run:

```powershell
docker build -t qalculus-web .
docker run --rm -p 3000:80 qalculus-web
```

Open [http://localhost:3000](http://localhost:3000).

## Repository structure

```text
.
├── .well-known/       Security contact metadata
├── assets/
│   ├── css/           base, home and documents styles, imported by main
│   ├── fonts/         Self-hosted Inter and Schibsted Grotesk fonts
│   ├── images/        Logo and social image assets
│   └── js/            Small browser behaviours
├── documents/         Public technical and website documents
├── scripts/           Security check and packaging
├── index.html         Main website
├── 404.html           Page for addresses that do not exist
├── Dockerfile         Nginx container build
├── nginx.conf         Static-site server and security headers
├── _headers           Security headers for compatible static hosts
├── vercel.json        The same headers for Vercel, which ignores _headers
├── .vercelignore      Limits a Vercel deployment to the website files
├── CONTRIBUTING.md    Rules for changing claims and pages
├── SECURITY.md        How to report a security problem
├── robots.txt         Search crawler rules
└── sitemap.xml        Public URL index
```

The root contains only website entrypoints and deployment configuration. Public documents, assets, and maintenance scripts stay in their own directories.

## Public status language

Website statements use three clear states:

- **Verified** means there is current runtime evidence for the stated path.
- **In development** means implementation work exists but the wider operational claim is not complete.
- **Research** means the work is exploratory and is not presented as shipped capability.

The current verified foundation is fifteen methods on Spark within their written contracts, formula, join and group-total steps, PostgreSQL reads and writes, and one real-data run of 26.1 million public loan records on a single laptop. Clusters, customer installations, many users at once, the AI proof agents and the planned research platform must keep their development or research labels until fresh evidence supports a change.

## Contact form

The contact form does not submit data to a website backend. It prepares an email and opens the visitor's configured email application.

## Theme preference

The homepage uses the light theme by default. The header switch stores the visitor's light or dark choice in browser local storage under `qalculus-theme`. This preference stays on the visitor's device and is not sent to Qalculus Labs.

## Security posture

The public surface is static and has no login, database, upload endpoint, analytics service, or public application API. Both fonts are self-hosted, so normal page rendering does not contact a third-party font service.

The deployment configuration applies a same-origin Content Security Policy, HSTS, clickjacking and MIME-sniffing protection, cross-origin isolation, a restricted permissions policy, explicit cache rules, and a version-pinned Nginx base image. The headers are written in three places: `vercel.json` for the live site, `_headers` and `nginx.conf`. Change them together; the security check compares `vercel.json` with `_headers`. `.vercelignore` is a list of what may be published, so a new file in the root must be added there.

See [SECURITY.md](SECURITY.md) for private reporting instructions and [documents/security.html](documents/security.html) for the public boundary note.

These controls reduce exposure but are not an independent penetration test or certification. Production security also depends on DNS, TLS, hosting, repository access, deployment credentials, and timely base-image updates.

## Packaging

Create a provider-neutral static package with:

```powershell
python -B scripts/security_check.py
python -B scripts/package_site.py
```

Generated files are written under `dist/` and are ignored by Git.

## Related repository

The website links to the main Qalculus product repository:

- [github.com/gpaudel10/qalculus](https://github.com/gpaudel10/qalculus)

Website presentation and product implementation remain separate so that public claims can be reviewed without mixing marketing files into the product codebase.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) before changing public claims, documents, or deployment headers.
