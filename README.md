# True GitHub Wrapped

Your year on GitHub in one picture, with private and work repos counted.

You need [GitHub CLI](https://cli.github.com), signed in to your account. On Windows it also needs Git Bash, which comes with Git.

```
gh extension install kartollikaa/gh-true-wrapped && gh true-wrapped
```

Your card opens in a new browser tab. There you can change its colours and save the picture.

Add a year to see an older one: `gh true-wrapped 2025`.

## What leaves your computer

The command reads repo languages and your commit counts through your own `gh` login. It opens the site with daily totals and language weights after `#` in the link; browsers do not send that part to the server. Code, repo names and your token stay with you. Anyone you give the full link to can see those totals.

The site counts visits with [GoatCounter](https://www.goatcounter.com), without cookies. It is told which kind of page was opened (start page, card or damaged link), the site you came from, and whether you saved or shared the picture or copied the command. Like any site, it also receives your IP address and browser version. Your login and totals are not sent.

## How it counts

- **Commits** is GitHub's contribution count: commits, pull requests, issues and reviews.
- **Languages** describe the repos you commit to, not the lines you wrote. Each repo's language shares are multiplied by the square root of your commits on its default branch. Forks are skipped.
- **Stars** are all-time, on your 100 most starred public repos.
- **Work repos** count when the organisation lets `gh` in. The command says how many repos GitHub refused.
- **Streak** can change between runs: GitHub sometimes answers the same request with activity moved to a neighbouring day.

## Development

The page in `docs/` is served by GitHub Pages and has no build step or server. Run tests with `npm test`. To try the command against a local page, run `python3 -m http.server 8787 -d docs` and set `TRUE_WRAPPED_SITE=http://localhost:8787`.

An independent project, not affiliated with GitHub. MIT licence; fonts are under the SIL Open Font License (`docs/fonts`).
