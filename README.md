# Oliver Inoa — Professional Portfolio

Personal technology portfolio and technical writeup archive for **Oliver Inoa** (`olivalein.github.io`), built with **Jekyll** and vanilla HTML/CSS/JavaScript for direct deployment on **GitHub Pages**.

## Positioning & Structure

- **Home (`#home`)**: Positioning summary, calls to action, and profile overview.
- **Experience (`#experience`)**: ATS-friendly overview of IT Support, Technical Operations, and Engineering Automation responsibilities at Pulinario Group.
- **Projects (`#projects`)**: Structured cards distinguishing workplace IT operations, independent engineering automation ([KEYDMIN](https://keydmin.com)), client Linux VPS deployments, internal LAN tools (*Sistema Mensura*), and personal cybersecurity research.
- **Research & Learning (`#research`)**: Core technical study areas paired dynamically with published Jekyll lab writeups.
- **Resume (`#resume`)**: Employment timeline, official education timeline (PUCE, UTESA, Politécnico Sagrado Corazón de Jesús), verified credential, categorized technical competencies, and downloadable PDF resume (`assets/files/Oliver-Inoa-Resume.pdf`).
- **Contact (`#contact`)**: Direct professional links and FormSubmit contact form.
- **Blog (`/blog/`)**: Dedicated archive of technical writeups generated from `_posts/` while preserving `/blog/:title/` permalinks.

## Publishing New Technical Articles

Add a new Markdown file inside `_posts/` following Jekyll naming conventions (`YYYY-MM-DD-slug.md`):

```markdown
---
layout: post
title: "Article Title"
date: 2026-12-20
categories: [Windows Internals, Endpoint Security]
image: "/assets/images/example.png"
description: "Short summary displayed on the Research & Learning feed and Blog archive."
---

Article content here...
```

Obsidian-style callouts (`>[!Note]`, `>[!Code]`, `>[!Warning]`, `>[!Tip]`) and fenced code blocks are styled automatically.

## Local Development

```bash
bundle install
bundle exec jekyll serve
```

## License

MIT License — see [LICENSE](LICENSE).
