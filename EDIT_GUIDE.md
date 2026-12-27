# Editing and publishing the portfolio

`src/config/portfolio.config.ts` is the checked-in, curated fallback. It supplies the initial public page, case studies, and metadata when no published record exists. Keep personal and project facts there so a fresh deployment still has useful content. Do not put essential copy inside project images.

For edits without a code deployment, sign in at `/admin`. The editor saves a private draft; visitors continue to see the last published version. Review the draft, then use **Publish changes** to validate and save a separate public record. A failed publish reports an error and does not claim that visitors have received the draft. The public record is allowlisted so private draft-only fields are not sent to visitors.

Locally, drafts, published content, history and messages are JSON files in `.portfolio-data/`, which Git ignores. Data from the older `.portfolio-admin-data.json` and `.portfolio-published-data.json` files is moved there automatically the first time the folder is needed. In production, publishing requires a persistent Upstash/Vercel KV store. Configure `KV_REST_API_URL` and `KV_REST_API_TOKEN` in the deployment environment. Without them, the site serves the checked-in fallback and Publish returns an error. Never commit these credentials.

Admin login requires `JWT_SECRET` and a bcrypt hash in `ADMIN_PIN_HASH`; a plain `ADMIN_PIN` is not used. Set these in the deployment environment, not in source control. To generate a hash locally, run `node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 12))" YOUR_NEW_PIN` and copy only the resulting hash to the environment variable. Choose a private PIN and secret.

After publishing, check the home page, `/projects/<slug>` pages, `/api/portfolio`, and page metadata in a private browser session. Projects marked **Featured** are shown first as selected work (aim for 3–4); every project appears in the full list at `/projects/`. Only add a GitHub link for a public repository: leave it empty for private code and the site shows "Private code · ask for a demo". Research entries (`kind: research`) are listed separately. Project counts are derived from this curated list, while public repository count comes from GitHub with a labeled fallback.

Before pushing local changes, run `npm run type-check`, `npm run lint`, `npm run build`, and `npm run test:e2e -- --workers=1`. The EverGreen Yarn-Management work is a separate Git repository and must be reviewed, committed, and pushed from that checkout independently.

## Skills, career plan and images

- **Projects:** set `date` to the start date and `stage` to a short label such as Released or Prototype. The full list at `/projects/` sorts itself.
- **Experience total:** calculated from the job dates. Gaps are not counted.
- **Skills:** set `usage` to `work` or `projects`, and `usedIn` to the jobs or projects that prove it. Leave out anything you are still learning.
- **Career plan:** shown on the Now page (`/now/`), not the home page. Edit `extras.learning` (Pages tab in the editor). Move a topic to Skills only when you can build, explain, debug and deploy something with it.
- **Research results:** the table comes from `results` on the research project. The numbers come from `summary.json` in the separate Forex-Research folder.
- **Icon and share image:** edit `public/icon.svg`, start the site, then run `npm run brand` to rebuild every icon size and `public/og.png`. Run it too after changing the headline, job title or photo. If the icon changes, raise the `?v=` number in `src/app/layout.tsx`.
- **Project screens:** the home page shows `images[0]` for selected projects. Use a 1600 x 1000 WebP in `public/projects/` with sample data only, never real customer or personal data, and set `mediaType` to `screenshot`. Images marked `concept` stay hidden.

## Resume

- The resume page, its print view and `public/Gokul_S_Resume.pdf` share one layout. It is a single plain column so resume scanners can read it.
- Jobs, education and certificates come from `src/config/portfolio.config.ts`. The phone number, summary, skills and project points are in `src/config/resume.config.ts`.
- After a change run `npm run resume`. It rebuilds the PDF, reads it back, and stops if text is missing or it no longer fits one page. If a dev server is already running, set `RESUME_URL=http://localhost:3000` first.
- Changes published from the admin editor update the page but not the PDF. Make them in the config file too, then rebuild.
