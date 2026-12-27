# Portfolio implementation status

Updated 2026-12-27. This records what is built and what is still open.

## Implemented

- Contact form with validation, honeypot, sending state, error recovery and success feedback.
- Public blog and Markdown articles, short notes, RSS, sitemap entries.
- Guestbook with opt-in GitHub comments.
- Now page (current work, tools and career plan), apps page, full project list and printable Resume.
- Footer navigation, social links and searchable keyboard command palette.
- Case-study breadcrumbs, contents, reading progress, previous/next projects and generated social images.
- Persistent primary navigation, mobile form layout and reduced-motion support.
- Locally hosted Satoshi fonts, removing external font CSS requests. Font files originate from Fontshare's Satoshi stylesheet.
- Extras editor tab, additional personal fields, server/client draft validation and ordered draft writes.
- Stale browser publication rejection; request-local memoization of published content.
- PIN length alignment, fail-closed authentication limiting during KV failures, cross-site admin request rejection, security headers and preserved production error logs.
- Corrected download mappings, experience description bullets and unique new blog slugs.
- Modern TypeScript target and a GitHub Actions check workflow.
- Version history (Dec 2026): publishes, 10-minute auto-saves, named versions, discard and pre-restore snapshots; compare with the draft and restore into the draft from Admin → History.
- Debounced draft saves, flushed before publish and on tab close.
- Blog workflow (Dec 2026): draft/published status, slugs, tags, cover, featured, reading time, preview and full-screen editor; new Writing index and article pages with contents, GFM, JSON-LD and older/newer links. Drafts are stripped server-side from every public surface.
- Contact delivery through Resend with optional visitor auto-reply; every message also saved to Admin → Inbox, with a Send test email check.
- Visitors no longer call the admin API on page load.

## Owner content / external verification

- Review the four draft articles in Admin → Blog and publish the ones you want.
- Supply new product screenshots and measured outcomes when available; existing captions retain concept/prototype provenance.
- Add Upstash Redis (KV) and a Resend API key in Vercel, then use Admin → Inbox → Send test email. Email sending is verified against a mocked Resend API only; no real email has been sent yet.
- GitHub Discussions permissions for comments still need checking on the live site.
- Downloads show actual GitHub release availability; a downloadable build must exist upstream.

## Broader analysis work still outstanding

Ideas beyond the original feature list that are not all complete:

- Atomic concurrent writes across two open editor tabs (the publish conflict check catches the common case).
- Some editors still save explicitly while others save as you type; nested-dialog accessibility review.
- JWT revocation/session management and full CSP resource restrictions.
- Bundle/Lighthouse budgets and analytics funnel instrumentation. The Graphify-guided unused-source cleanup is complete; see ARCHITECTURE.md.
- Repository quality dashboard, newsletter, tailored server PDF, live CI dashboard and other proposed product features.

Existing authentication libraries were retained. Replacing established PIN hashing merely to reduce dependency weight would require migration planning.
