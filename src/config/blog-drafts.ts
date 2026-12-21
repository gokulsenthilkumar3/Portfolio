import type { BlogPost } from '@/lib/types/portfolio'

// First drafts of articles, based on the projects' own READMEs, PRDs and
// commit history. They are status 'draft', so they stay hidden from the
// public blog, RSS and sitemap until they are reviewed in Admin → Blog and
// switched to Published.

export const blogDrafts: BlogPost[] = [
  {
    id: 'post-heatshift-safe-work-hours',
    slug: 'turning-a-weather-forecast-into-safe-work-hours',
    status: 'draft',
    featured: true,
    title: 'Turning a weather forecast into safe work hours',
    date: '2026-12-21',
    readTime: '6 min read',
    category: 'Product',
    tags: ['heatshift', 'product', 'cloudflare'],
    excerpt: 'Public heat warnings cover a district for a whole day. A site supervisor needs to know which hours are safe for which work. Notes from building HeatShift.',
    content: `A heatwave warning says something like *"heatwave conditions, Jaipur district, today"*. That is useful for the public. It is not useful for a construction supervisor who has to decide, at 6 a.m., when the crew should stop carrying steel and how long the breaks should be at 2 p.m. compared with 9 a.m.

HeatShift is my attempt to answer that supervisor's question: **which hours today are safe for which kind of work?**

## The problem is the last mile, not the forecast

The heat-stress *number* is becoming free. Hourly forecasts from Open-Meteo cover every location, and tools like SHRAM already publish district-level heat-stress indexes for outdoor workers. Competing on the forecast would be pointless.

What is missing is everything after the number:

- a **schedule for one site and one type of task**, not a district
- a way to get it to workers who may not read, on low-end Android phones
- a **record** that the precautions were followed

So the product is built around those three things, and the forecast is just an input.

## From forecast to WBGT

Air temperature alone is a poor guide to heat stress. The standard measure for work is **WBGT** (wet-bulb globe temperature), which combines air temperature, humidity, wind and radiant heat from the sun.

Handheld WBGT meters are accurate but cost tens of thousands of rupees and give no forecast. HeatShift estimates WBGT instead:

1. Fetch the hourly forecast for the site's coordinates.
2. Work out the sun's position for each hour.
3. Estimate WBGT in the sun with the Liljegren model, and in the shade with a simpler enclosure model.
4. Add a +1 °C safety margin, and warn when the forecast is stale.

The engine is plain TypeScript in \`src/core/\`, shared by the Cloudflare Worker and the app, so the same numbers appear everywhere and the engine is easy to unit test.

## From WBGT to a work–rest schedule

A WBGT value then becomes a band, and the band becomes minutes of work and rest per hour. Two details matter more than I expected:

- **Workload.** Light, moderate and heavy work get different limits.
- **Acclimatisation.** A worker in their first week in the heat should not follow the same schedule as someone who has worked through the summer, so each crew group can be marked as new or acclimatised.

> All thresholds live in one file, \`thresholds.ts\`, and they are drafts. Before anyone relies on them on a real site, they need sign-off from an occupational health professional.

I would rather ship a tool that says that clearly than one that looks more certain than it is.

## A crew card you don't have to read

The schedule is for the supervisor. The crew gets a **crew card**: a picture of the day, in Hindi or English, drawn on a canvas and shared as an image through the phone's share sheet, which usually means WhatsApp. Reaching workers through the supervisor's phone works better than asking every worker to install an app.

There is also an offline first-aid guide with one-tap 108 and 112 call buttons, and an on-device daily log.

## Why a contractor would pay

This was the hardest part of the product thinking. In India, heat rules for construction sites are advisory, not binding, so "compliance" is not a selling point.

What does save a contractor money is **work quality**. Hot, dry, windy afternoons make fresh concrete lose water too quickly, which leads to cracking and rework. HeatShift estimates the evaporation rate and checks the placing temperature to suggest a **concrete pour window**. That turns heat data into something an engineer plans around, rather than something that only costs output.

## What's next

The pilot build covers site setup, the hourly forecast, schedules, crew cards, the first-aid guide and the pour window. Still to do:

- accounts and server storage, so logs can be locked and kept as a heat-management record
- alerts and a multi-site dashboard
- voice notes and a printable site poster for the crew card
- expert review of the heat and concrete limits

If you work in construction safety or occupational health and want to look at the limits, I would like to hear from you.`,
  },
  {
    id: 'post-building-lang',
    slug: 'building-lang-a-typed-language-in-rust',
    status: 'draft',
    featured: false,
    title: 'Building Lang: a statically typed language with its own VM',
    date: '2026-12-21',
    readTime: '6 min read',
    category: 'Engineering',
    tags: ['lang', 'rust', 'compilers'],
    excerpt: 'Why I am writing a programming language in Rust, how the pipeline fits together — parser, Hindley-Milner type checker, register VM, language server — and what I learned from writing the design down first.',
    content: `Lang is a statically typed, expression-oriented programming language with a bytecode VM, written in Rust. It is a learning project with real standards: a test suite, a fuzzer, CI, installers and an editor extension.

\`\`\`text
fn greet(name: String) -> String {
    return "Hello, " + name + "!";
}

fn main() {
    println(greet("World"));
}
\`\`\`

## Design before code

Before writing the parser I wrote ten short RFCs: vision and non-goals, syntax philosophy, grammar, type system, memory model, effect system, toolchain, performance and diagnostics, packages, and stability.

Most of them are not implemented yet. Writing them first still paid off, because every later argument with myself had an answer to point at. When I was tempted to add a feature, the non-goals RFC usually said no.

The RFC I return to most is the one on diagnostics. Its rule is that **error messages are a product requirement, not an afterthought**: they should explain the problem in plain English and point at the right place, and one syntax error should not cascade into twenty.

## The pipeline

The compiler is a Cargo workspace with one crate per stage:

| Crate | Job |
|---|---|
| \`lang-parser\` | Lexer, recursive-descent parser, spanned AST, pretty-printer |
| \`lang-semantic\` | Scopes, mutability checks |
| \`lang-typecheck\` | Hindley-Milner inference and unification |
| \`lang-ir\` | IR builder and a register-based bytecode VM |
| \`lang-lsp\` | Language server: hover, completion, go to definition |
| \`lang-cli\` | The \`lang\` command: run, build, check, fmt, new |

Keeping the stages in separate crates forced clean boundaries. The language server, for example, reuses the parser and type checker without knowing anything about the VM.

### Parsing

The parser is hand-written recursive descent, with no parser generator. Every AST node carries its source span, which is what makes good error messages and editor features possible later. A cargo-fuzz harness feeds it random input; the only rule is that the parser must never panic.

### Type inference

The type checker uses Hindley-Milner inference: generate constraints, solve them by unification, and generalise let-bound functions so generics work without annotations everywhere. The occurs check, which stops a type from being defined in terms of itself, was the first bug the tests caught.

### The VM

The IR is register-based rather than stack-based. Instructions name their source and destination registers (\`Binary { dest, op, lhs, rhs }\`), which makes the IR easier to read when debugging and maps well to the SSA form I am now adding for optimisation passes.

## Tooling is part of the language

A language without an editor experience is hard to use, even for its author. Lang ships:

- \`lang check\` for fast type-checking without running anything
- \`lang fmt\` to format code into one canonical style
- a language server, so any LSP editor gets errors, hover types and completion
- a VS Code extension, and install scripts for Linux, macOS and Windows

Building the language server early also tested the compiler's design: if the parser cannot recover from errors, the editor goes blank every time you type.

## What I learned

- **Spans everywhere, from day one.** Adding source locations later would have meant rewriting every stage.
- **Fuzz the parser.** It found crashes on inputs I would never have written by hand.
- **Small RFCs beat a big spec.** Each one is short enough to finish and to revisit.

## What's next

Version 0.3 covers the parser, type checker, VM and editor support. The bigger design questions are still ahead: a memory model based on affine ownership and region inference, an effect system for declaring what a function is allowed to do, and a package manager.

The code is on GitHub at [gokulsenthilkumar3/lang](https://github.com/gokulsenthilkumar3/lang).`,
  },
  {
    id: 'post-load-tests-that-last',
    slug: 'writing-load-tests-that-last',
    status: 'draft',
    featured: false,
    title: 'Writing load tests that are still useful six months later',
    date: '2026-12-21',
    readTime: '5 min read',
    category: 'Testing',
    tags: ['k6', 'performance', 'testing'],
    excerpt: 'A load test that nobody trusts is worse than none. The habits that make k6 scripts readable, repeatable and worth keeping in a release pipeline.',
    content: `Most load tests are written once, for one release, and then quietly rot. The script still runs, but nobody remembers what "good" looked like, the test data has expired, and a red result gets re-run until it turns green.

Working as an SDET, I have come to think of performance tests as code that needs the same care as the product. These are the habits that have helped me most with k6.

## 1. Write the pass/fail rule into the script

A load test without thresholds produces a report, not a result. k6 lets you state the rule in the script itself:

\`\`\`javascript
export const options = {
  thresholds: {
    http_req_failed: ['rate<0.01'],          // under 1% errors
    http_req_duration: ['p(95)<800'],        // 95% of requests under 800 ms
  },
}
\`\`\`

Now the run fails on its own, and the pipeline can act on it. The numbers should come from an agreed target or a measured baseline, not from whatever the first run happened to produce.

## 2. Name requests so the results are readable

Dynamic URLs such as \`/orders/8f3a…\` turn into hundreds of separate rows in the results. Group them:

\`\`\`javascript
http.get(\`\${BASE_URL}/orders/\${id}\`, { tags: { name: 'GET /orders/:id' } })
\`\`\`

The same idea applies to \`group()\` blocks for user journeys. A failure report that says *"checkout → payment p95 went from 600 ms to 1.4 s"* gets fixed. One that says *"something is slow"* does not.

## 3. Check responses, not just status codes

A fast 200 with an error page in the body is not a success. Use \`check()\` to assert on what the user would actually see, such as a field in the JSON or a non-empty list. Checks don't fail the run by default, so add a threshold on the \`checks\` rate as well.

## 4. Make test data part of the test

Most flaky load tests are really data problems: accounts that were deleted, tokens that expired, a shared record that every virtual user edits at once.

- Create or load the data in \`setup()\` and clean up in \`teardown()\`.
- Give each virtual user its own records where writes are involved.
- Keep secrets and base URLs in environment variables, never in the script.

## 5. Choose the shape of the load deliberately

"Run 100 users for 10 minutes" answers a vague question. Decide what you are testing first:

| Question | Shape |
|---|---|
| Does this release perform like the last one? | Short, steady load at a known level, on every build |
| Where does it break? | Ramp up gradually until thresholds fail |
| Does it degrade over time? | Moderate load for hours |
| Does it survive a burst? | A sudden spike, then back to normal |

Only the first one belongs in every pipeline run. The others are scheduled or run before big releases.

## 6. Treat the pipeline as the audience

The most useful change is often the simplest: run a small, fast smoke version of the load test as a quality gate in the release pipeline, and keep the heavy runs on a schedule. A gate that runs every time catches regressions while the change is still fresh in someone's mind.

## The test for a test

My rule of thumb: if someone new to the team can read the script, understand what it protects, and trust a red result without re-running it, the test is worth keeping. If not, it needs work, however impressive the graphs look.`,
  },
  {
    id: 'post-portfolio-drafts-history-inbox',
    slug: 'finishing-my-portfolio-drafts-history-and-an-inbox',
    status: 'draft',
    featured: false,
    title: 'Finishing my portfolio: drafts, version history and an inbox',
    date: '2026-12-21',
    readTime: '5 min read',
    category: 'Engineering',
    tags: ['nextjs', 'portfolio', 'redis'],
    excerpt: 'A portfolio with a built-in editor needs the boring parts too: drafts that never leak, a way back from mistakes, and contact messages that cannot get lost.',
    content: `This site has a private editor built in. I can change projects, text and articles in the browser and publish when I'm ready. This post covers the last pieces I added to make that safe to use: version history, a proper writing workflow, and reliable contact delivery.

## Draft and published are separate

Everything I edit goes into a **draft**. Visitors only ever see the **published** copy. Both live in Upstash Redis through its REST API, because serverless functions on Vercel have no filesystem that survives a deploy. In local development the same code writes JSON files instead.

The rule I care about most is that a draft never leaks. Unpublished articles are removed on the server before any data reaches a page, the RSS feed or the sitemap. Hiding them in the browser would not be enough, because the data would still be in the page source.

## Version history

Before this change there was exactly one draft and one published copy. One bad edit or an accidental delete, and the old content was gone.

Now the editor keeps a history of up to 40 versions:

- every **publish** is recorded
- the draft is **auto-saved** every 10 minutes while I edit
- I can save a **named version** before a big change
- **discarding** a draft or **restoring** an old version first snapshots the current draft, so both can be undone

Each snapshot is stored under its own key, with a small index listing them. That keeps every value well below Redis size limits, however large the site grows.

Restoring never goes straight to the live site. It loads the old version into the draft, so I can check it and then publish. The History tab can also compare any version with the current draft, field by field, before I restore it.

## Fewer requests while typing

The editor used to send a request on every keystroke. Edits are now applied on screen immediately, while the server writes are debounced per section and flushed before publishing. If the tab closes with a change still waiting, the browser warns first.

## A real writing workflow

Articles now have a draft or published status, a URL slug that follows the title until I edit it, tags, an optional cover image, a reading time worked out from the text, and a full-screen editor with a live Markdown preview. Tables, task lists and code blocks all render.

On the public side, the Writing page has a featured article, tag filters and a list by year. Each article has a table of contents, previous and next links, and structured data for search engines.

## Contact messages that can't get lost

The contact form used to depend on a third-party email widget. Now it works in two independent steps:

1. The message is emailed to me through Resend, with *reply-to* set to the sender. Optionally, the sender gets a confirmation email.
2. The message is saved to an **Inbox** in the editor, whether or not the email went through.

The visitor sees "sent" only if at least one of those worked. If both fail, they get my email address instead of a false success. The Inbox also has a **Send test email** button, so I can check delivery after changing any settings.

## What I'd tell myself at the start

Build the undo before you need it. Version history felt like a nice-to-have until I imagined deleting the wrong project five minutes before sharing the link.`,
  },
]
