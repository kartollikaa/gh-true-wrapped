# True GitHub Wrapped

Your year on GitHub in one picture, with private and work repos counted.

**Quick card:** open the site and type a GitHub username.

**Everything, work included:** needs [GitHub CLI](https://cli.github.com), signed in.

```
gh extension install kartollikaa/gh-true-wrapped
gh true-wrapped
```

Add a year to see an older one: `gh true-wrapped 2025`.

## What leaves your computer

The command reads repo languages and your commit counts through your own `gh` login. It opens the site with daily totals and language weights after `#` in the link; browsers do not send that part to the server. Code, repo names and your token stay with you. Anyone you give the full link to can see those totals.

## How it counts

- **Commits** is GitHub's contribution count: commits, pull requests, issues and reviews.
- **Languages** describe the repos you commit to, not the lines you wrote. Each repo's language shares are multiplied by the square root of your commits on its default branch. Forks are skipped.
- **Stars** are all-time, on your 100 most starred public repos.
- **Work repos** count when the organisation lets `gh` in. The command says how many repos GitHub refused.
- **Streak** can change between runs: GitHub sometimes answers the same request with activity moved to a neighbouring day.

## Development

```
npm install
npm test
npm run dev
```

`npm run dev` needs a `.dev.vars` file with `GITHUB_TOKEN=`: a classic token with **no scopes**. A token with more access would undercount its owner. To try the command against a local site, set `TRUE_WRAPPED_SITE=http://localhost:8787`.

Deploy: `npx wrangler secret put GITHUB_TOKEN`, then `npm run deploy`, then put the site address into `SITE` in `gh-true-wrapped`.

An independent project, not affiliated with GitHub. MIT licence; fonts are under the SIL Open Font License (`public/fonts`).
