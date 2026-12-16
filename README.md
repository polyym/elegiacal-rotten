# elegiacal & rotten

Poems by Necrosis, at [elegiacally-rotten.com](https://elegiacally-rotten.com). The site is built with Next.js and exported as static pages. One Netlify Function sends the contact form's messages by email.

## Adding a poem

Every poem is in `src/content/poems.ts`, newest first.

1. Put its cover in `public/Images/`.
2. Copy an entry to the top of the list and give it the next id up. The id is the poem's address, `/post/<id>`, and never changes.
3. Write its `excerpt`: a line or two of the post, usually its opening words, on one line, with a slash and a space either side where a verse line ends, as in `leaving. / You told me`. Search engine results and link previews show it.
4. Run `npm test`. It checks every entry: unique ids, real dates in order, a cover that exists, nothing left blank, no verse line broken in two, and each series complete.

A poem changed after it was published can have an `updatedOn` date, which its page shows. The parts of a series each have a `series` with its name and part number, and their pages link to one another. The test fails any line that starts in lower case straight after another line, since that is how a broken line shows, so a poem written that way on purpose needs the check changed.

Short stories go in `src/content/stories.ts` in the same way. The Short Stories page appears once that list has an entry.

## Running it locally

It needs Node.js 26, the version in `.nvmrc`.

```sh
npm install
npm run dev
```

The site is then at http://localhost:3000. Before pushing, run the checks:

```sh
npm test
npm run check
npm run lint
npm run format:check
npm run test:e2e
```

`npm run test:e2e` builds the site, serves it and runs the browser tests against it, including an accessibility audit of every page and of what the menu, search and contact form show. The first time, install the browser with `npx playwright install chromium`.

`npm run build` and then `npm run preview` serve the built site at http://localhost:4173, with the headers and redirects from `netlify.toml`. `PORT` sets another port. The browser tests use 4173 too, so stop the preview first, or they refuse to start.

Neither `npm run dev` nor `npm run preview` runs the contact function. `netlify dev`, from the Netlify CLI, runs it with the site. Only the live site sends mail: a local copy or a Deploy Preview checks a message and says that nothing was sent, so no local `.env` is needed.

## Deployment

Netlify builds every push to `main` and publishes `out/`. It runs the unit tests, type check, lint and format check first, and a failure stops the deploy. A pull request gets a Deploy Preview.

GitHub Actions runs the same checks and the browser tests on every push to `main` and every pull request into it, and checks the workflows themselves with zizmor. On a push it runs beside the deploy: it reports a fault but does not stop it. That is why the browser tests are worth running first.

- `netlify.toml` sets the build, the security headers and the redirects.
- `scripts/script-policy.ts` runs at the end of each build. It lists each page's own inline scripts in that page, so that the browser runs no others. Netlify must not change the scripts in the pages after that, or the browser blocks them.
- `netlify/functions/contact.mts` is the contact function, at `/api/contact`. Netlify limits it to five requests a minute from one IP address. The count is approximate, and Netlify can take some seconds to start refusing. That slows a flood down but is not a spam filter.
- The privacy page, `src/app/privacy/page.tsx`, says what the form and Netlify do with a visitor's details. A change to the form, the function or the hosting needs a matching change there.
- Photographs go through Netlify's image service, which sizes them for each screen. Two small backgrounds, each under 50 KB, are plain CSS and are sent as they are.

## Environment variables

Only the contact function reads these. Set them in the Netlify dashboard under Project configuration, Environment variables, never in a committed file. Mark them as secret: a secret value cannot be read back from the dashboard, and Netlify fails any build whose files contain it. So never write either email address in the repository or on a page. Give them a value for the Production context only, so that Deploy Previews never hold the password. Where the Netlify plan offers scopes (Pro and above), also limit them to the Functions scope, so that the build does not hold it either; on other plans every variable reaches the production build too. A value set or changed takes effect from the next deploy. `.env.example` lists them.

| Name                 | What it is                                                                                                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GMAIL_USER`         | The Gmail account that signs in and sends the form's messages, and their From address. Gmail replaces any From that is not this account or one of its verified "Send mail as" addresses |
| `GMAIL_APP_PASSWORD` | A Google app password for that account, made at https://myaccount.google.com/apppasswords. It needs two-step verification on                                                            |
| `CONTACT_RECIPIENT`  | The address the form's messages go to. It may be the same as `GMAIL_USER`                                                                                                               |

An app password lets whoever holds it read and send all the mail of its account. A Gmail account kept for the form alone, sending to your own address, means a leaked password opens only that account and not your inbox.

If one is missing, or `GMAIL_USER` or `CONTACT_RECIPIENT` is not an email address, the live form tells visitors it cannot send messages right now, and the function's log names the variable. A wrong app password shows in the log only as a failed sign-in ("Invalid login"), and visitors are told something went wrong. A mistyped recipient address is not caught, so send a test message after setting them.

## Updating packages

The repository has no Dependabot configuration, so the packages and the workflows' actions are updated by hand. `npm outdated` lists newer versions and `npm audit` lists known advisories. TypeScript stays on 6.0 (`~6.0.3` in `package.json`) until typescript-eslint accepts a newer version. Each action in `.github/workflows` is pinned to a commit, with its version in a comment beside it, and changes only when that line is edited.
