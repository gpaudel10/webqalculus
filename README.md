# Qalculus Labs website

This repository contains the public website for [Qalculus Labs](https://qalculus.info/). It is a small static site built with HTML, CSS, and a few short JavaScript files.

The public site presents the current Data System evidence, AI and quantum research, technical documents, and the boundaries between verified work, development, and research.

The site uses plain language and few boxes. The homepage opens with a mountain ridge that is also a made-up series of numbers: `assets/js/ridge.js` draws it and runs a simple peak finder, a rolling average and an outlier check on it. Schibsted Grotesk (headings) and Inter (text) are served locally. `stage.js` runs the clock and the play and pause button, and `pipeline.js`, `waves.js` and `motion.js` draw the other moving figures. All of them compute what they show. Visitors whose device asks for reduced motion start with still pictures and a play button. Please keep numbered 01 / 02 / 03 sections out of new pages.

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
│   ├── fonts/         Self-hosted Inter webfont
│   ├── images/        Logo and social image assets
│   └── js/            Small browser behaviours
├── documents/         Public technical and website documents
├── scripts/           Packaging utilities
├── index.html         Main website
├── 404.html           Page for addresses that do not exist
├── Dockerfile         Nginx container build
├── nginx.conf         Static-site server and security headers
├── _headers           Security headers for compatible static hosts
├── vercel.json        The same headers for Vercel, which ignores _headers
├── .vercelignore      Limits a Vercel deployment to the website files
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

## Theme and motion preferences

The homepage uses the light theme by default. The header switch stores the visitor's light or dark choice in browser local storage under `qalculus-theme`. This preference stays on the visitor's device and is not sent to Qalculus Labs. The play and pause choice is stored the same way under `qalculus-motion`.

## Security posture

The public surface is static and has no login, database, upload endpoint, analytics service, or public application API. Both fonts are self-hosted, so normal page rendering does not contact a third-party font service.

The deployment configuration applies a same-origin Content Security Policy, HSTS, clickjacking and MIME-sniffing protection, cross-origin isolation, a restricted permissions policy, explicit cache rules, and a version-pinned Nginx base image. See [SECURITY.md](SECURITY.md) for private reporting instructions and [documents/security.html](documents/security.html) for the public boundary note.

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
