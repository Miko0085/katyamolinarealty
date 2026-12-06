# MOLINA Asset Licensing Register

Status reflects evidence present in the isolated `main` source snapshot `c76bbc3ef478d138940217459b6cb916dc6d4451`, not a legal opinion. Visual implementation and local QA are not blocked by pending rights; public production use or redistribution is.

The per-file inventory, byte size and SHA-256 for every local image, SVG and font are recorded in [`artifacts/qa/MOLINA-GLOBAL-AUDIT-001/asset-licensing-inventory.json`](artifacts/qa/MOLINA-GLOBAL-AUDIT-001/asset-licensing-inventory.json). It also lists all unique referenced YouTube thumbnail URLs and the pages that reference them.

| Asset group | Source / owner evidence | Current use | Status | Before production |
|---|---|---|---|---|
| `assets/fonts/Outfit-VariableFont_wght.ttf` | Google Fonts repository and SIL OFL 1.1 are recorded in `MOLINA_DESIGN_SYSTEM.md` | Site typography | VERIFIED (per project record) | Preserve OFL notice and confirm distribution package includes license |
| Aida Light display font | CSS uses `local("Aida Light"), local("Aida-Light")`; no Aida font file found in the repo or checked Windows font stores | Approved display-font declaration; system fallback currently renders where Aida is absent | LICENSE REQUIRED / file unavailable locally | Owner to provide/authorize a licensed local font for visual QA and confirm webfont rights before production |
| `assets/image-2.jpg` through `assets/image-9.jpg` | Source/rights-holder not documented in this snapshot | Existing page imagery and prototype forms/cards | OWNER CONFIRMATION REQUIRED | Record origin, rights-holder, allowed channels/territory/term, and production permission |
| `assets/home-h-desktop-day.webp`, `assets/home-h-mobile-day.webp` | Source/rights-holder not documented in this snapshot | Approved Home H visual composition in the prototype | OWNER CONFIRMATION REQUIRED | Confirm original source and public-web usage rights; do not replace during design QA |
| `assets/hero-yachts.webp`, `assets/hero-aviation.webp` | Source/rights-holder not documented in this snapshot | Service/future-direction imagery | OWNER CONFIRMATION REQUIRED | Confirm source and allowed public-use rights; Aviation remains deferred |
| `assets/image-0.svg`, `assets/image-1.svg`, `assets/image-10.svg`, `assets/image-11.svg`, `assets/molina-group-original.svg` | Source/rights-holder/brand approval is not fully documented in this snapshot | Logo/graphic assets | OWNER CONFIRMATION REQUIRED | Confirm approved master, ownership and allowed formats before production |
| `assets/map-demo.svg`, `assets/yacht-concept-0.svg` through `assets/yacht-concept-2.svg` | Prototype/demo assets; source/rights-holder not documented | Local technical/design preview | OWNER CONFIRMATION REQUIRED | Confirm these are project-created or licensed; do not present demo data as live inventory |
| 143 unique `i.ytimg.com` / `img.youtube.com` thumbnail URLs | YouTube thumbnail endpoints associated with IDs in media records; channel/video rights not verified | Remote thumbnails on media/library routes | PENDING VERIFICATION | Confirm each source/video rights and platform terms before rehosting or relying on thumbnails in production; keep external, do not copy to local assets without permission |

Hash inventory is evidence of which bytes were audited; it is not evidence of ownership or a license. No commercial font file was acquired or copied, and no image was altered as part of the audit.
