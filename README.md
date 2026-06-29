# Qalculus Labs website

This repository contains the public website for [Qalculus Labs](https://qalculus.info/). It is a small static site built with HTML, CSS, and a short JavaScript file for the contact form.

The public site presents the current Data System evidence, AI System research, technical documents, and the boundaries between verified work, development, and research.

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
│   ├── css/           Modular styles and the main import entrypoint
│   ├── images/        Logo and social image assets
│   └── js/            Small browser behaviours
├── documents/         Public technical and website documents
├── scripts/           Packaging utilities
├── index.html         Main website
├── Dockerfile         Nginx container build
├── nginx.conf         Static-site server and security headers
├── _headers           Security headers for compatible static hosts
├── robots.txt         Search crawler rules
└── sitemap.xml        Public URL index
```

The root contains only website entrypoints and deployment configuration. Public documents, assets, and maintenance scripts stay in their own directories.

## Public status language

Website statements use three clear states:

- **Verified** means there is current runtime evidence for the stated path.
- **In development** means implementation work exists but the wider operational claim is not complete.
- **Research** means the work is exploratory and is not presented as shipped capability.

The current verified foundation is the bounded distributed Mahalanobis batch path. Broader kernel support, production operations, and AI System concepts must keep their development or research labels until fresh evidence supports a change.

## Contact form

The contact form does not submit data to a website backend. It prepares an email and opens the visitor's configured email application.

## Packaging

Create a provider-neutral static package with:

```powershell
python -B scripts/package_site.py
```

Generated files are written under `dist/` and are ignored by Git.

## Related repository

The website links to the main Qalculus product repository:

- [github.com/gpaudel10/qalculus](https://github.com/gpaudel10/qalculus)

Website presentation and product implementation remain separate so that public claims can be reviewed without mixing marketing files into the product codebase.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) before changing public claims, documents, or deployment headers.
