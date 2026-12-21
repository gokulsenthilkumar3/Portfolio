# Gokul Senthilkumar — Portfolio

Personal portfolio for Gokul Senthilkumar, a Software Development Engineer in Test and full-stack developer.

## Stack

- Next.js 16 App Router and React 19
- TypeScript, Tailwind CSS, and CSS tokens
- GSAP, Framer Motion, Lenis, and a capability-gated Three.js hero
- Protected admin editor with server-side PIN/JWT authentication

## What is included

- A focused hero that explains the SDET/full-stack practice in one read.
- Selected work cards with detail dialogs, source links, and progressive-motion fallbacks.
- Profile timeline using curated achievements and the earliest career start.
- About portrait and verified profile metrics.
- Skills category filters with accessible announcements and pause/play control.
- Direct email/social contact and a keyboard-friendly mobile navigation.
- `/admin` authentication gate and one responsive editor drawer for private drafts.

The public page treats `src/config/portfolio.config.ts` as its source of truth. External GitHub and LinkedIn integrations are optional admin-side tools and never rewrite the public copy automatically.

## Project structure

```text
src/
├── app/                    # Public page, admin gate, and API routes
├── components/
│   ├── admin/              # Authenticated editor and draft persistence
│   ├── portfolio/          # Hero, work, skills, about, and contact sections
│   ├── shared/             # Navigation, profile, theme, and route chrome
│   └── ui/                 # Reusable controls
├── config/portfolio.config.ts
├── lib/                    # Auth, storage, hooks, and content helpers
└── styles/                 # Public cinematic design system
```

## Local development

```bash
npm install
npm run dev                 # http://localhost:3000
npm run type-check
npm run build
npm run test:e2e
```

If `npm` is unavailable in a managed environment, run the equivalent scripts with the bundled Node runtime and the binaries in `node_modules`.

### Environment variables

```env
ADMIN_PIN_HASH=             # bcrypt hash for the private editor PIN
JWT_SECRET=                 # long random secret for the admin session cookie
KV_REST_API_URL=            # Upstash Redis / Vercel KV — required in production
KV_REST_API_TOKEN=          #   (drafts, publishing, version history, inbox, rate limits)
RESEND_API_KEY=             # contact form email delivery (resend.com)
CONTACT_TO_EMAIL=           # optional, defaults to the site email
CONTACT_FROM_EMAIL=         # optional, e.g. "Gokul <hello@your-domain>"; needs a verified domain
CONTACT_AUTOREPLY=false     # "true" sends visitors a confirmation (verified domain only)
GITHUB_TOKEN=               # optional, raises GitHub API rate limits
GITHUB_USERNAME=gokulsenthilkumar3
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

The curated profile works without optional integrations. In local development, drafts, history and messages are stored as JSON in `.portfolio-data/` (ignored by Git).

### Private editor

Sign in with the PIN to edit content in place. Edits are saved as a draft (debounced while typing) and only go live when you publish.

| Tab | What it does |
|---|---|
| Blog | Draft/published articles, slug, tags, cover, featured, Markdown preview, full-screen writing |
| Inbox | Every contact message, delivery status, reply, read/unread, delete, **Send test email** |
| History | Last 40 versions: every publish, auto-saves every 10 min, named versions. Compare with the draft, restore into the draft, discard the draft |

Unpublished articles are removed on the server from pages, `/api/portfolio`, the RSS feed and the sitemap.

### Go-live checklist

1. **Storage:** in Vercel → Storage, add the Upstash Redis integration (creates `KV_REST_API_URL` and `KV_REST_API_TOKEN`). Without it, production cannot save drafts, history or messages.
2. **Email:** create a Resend API key and set `RESEND_API_KEY`. To email visitors a confirmation, verify a domain in Resend, set `CONTACT_FROM_EMAIL` to an address on it and `CONTACT_AUTOREPLY=true`.
3. Redeploy, sign in, open **Inbox → Send test email** and confirm it arrives.
4. Submit the public contact form once and check it appears in the Inbox and your mailbox.
5. Review the draft articles in **Blog**, switch the ones you want to *Published*, then **Publish changes**.

## Deployment

Run the type check, production build, and end-to-end suite before publishing. The repository is configured for the Sites hosting workflow; keep `.openai/hosting.json` in place so the project is published with its configured project ID.

See [AUDIT.md](AUDIT.md) for the latest verified audit and known follow-ups.

## License

MIT — see [LICENSE](LICENSE).
