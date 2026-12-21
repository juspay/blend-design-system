# Beta Release Guide

How to cut and publish a beta of `@juspay/blend-design-system`. For the full release model (versioning, stable promotion, OIDC publishing) see [RELEASE_WORKFLOW.md](./RELEASE_WORKFLOW.md).

`blend-native` is released separately with the `Publish Native to NPM` workflow; this guide does not cover it.

## At a glance

A beta takes **two PRs** and **two workflow runs**:

| Step | What                                                     | Where                              |
| ---- | -------------------------------------------------------- | ---------------------------------- |
| 1    | Open PR `dev` → `staging`, **do not merge yet**          | GitHub, Pull requests              |
| 2    | Run `Create Beta Release`                                | Actions, from `staging`            |
| 3    | Open the version PR from the run summary, merge to `dev` | Link at the top of the run summary |
| 4    | Merge the PR from step 1                                 | GitHub, merge commit               |
| 5    | Run `Publish to NPM`                                     | Actions, from `staging`            |
| 6    | Check npm                                                | Terminal                           |

## Steps

### 1. Open the `dev` → `staging` PR (leave it open)

New PR with **base: `staging`**, **compare: `dev`**. Title it e.g. `chore: sync dev to staging`. Do **not** merge it yet: it will pick up the version bump in step 3, so one PR covers both.

### 2. Run `Create Beta Release`

Actions → **Create Beta Release** → **Run workflow**, with **Use workflow from: `staging`**.

| Input                           | Next beta of the same version (e.g. `beta.5` → `beta.6`) | First beta of a new version |
| ------------------------------- | -------------------------------------------------------- | --------------------------- |
| Increment existing beta version | ✅ checked                                               | unchecked                   |
| Version bump type               | ignored                                                  | `patch`, `minor` or `major` |

Wait for the run to finish green. It has bumped the version, generated the changelog, pushed tag `v<version>`, created the GitHub pre-release and pushed branch `release/update-beta-version-<version>`.

### 3. Open and merge the version PR

At the top of the run's **Summary** page, click **👉 Open the release PR**. GitHub's new-PR page opens with base `dev`, title, body, labels and assignee filled in.

- Check **Files changed** is only `packages/blend/package.json` and `docs/CHANGELOG.md`. `CHANGELOG.md` showing many deleted lines is normal: it is rewritten with only the newest release's notes each time.
- "N commits" more than 1 is also normal: the branch starts from `staging`, which has merge commits `dev` does not.
- Click **Create pull request**, get one approving review, and merge it into `dev` (either merge option is fine).

### 4. Merge the `dev` → `staging` PR from step 1

It now also contains the version bump. Merge it with **Create a merge commit**. Never squash `dev` → `staging`: squashing makes the branches diverge and the next sync shows the same commits again.

### 5. Run `Publish to NPM`

Actions → **Publish to NPM** → **Run workflow**, **Use workflow from: `staging`**, type `PUBLISH`. From `staging` it publishes under the `beta` dist-tag.

### 6. Check

```bash
npm view @juspay/blend-design-system dist-tags
```

`beta` should show the new version. Then try it in a scratch project:

```bash
npm install @juspay/blend-design-system@beta
```

## Next beta, or stable

- **Issues found:** fix on `dev`, then repeat from step 1 with **Increment existing beta version** checked.
- **Ready for stable:** run **Promote Beta to Stable** from `staging`. Its summary has the same **Open the release PR** link, for a PR into `main`. Merge it, then run **Publish to NPM** from `main` (publishes under `latest`).

## Things to know

- **Why you open the version PR, not a bot.** Org policy blocks `GITHUB_TOKEN` from opening PRs, so the workflow pushes the branch with `scripts/push-release-branch.sh` and gives you a prefilled link instead.
- **The changelog only lists commits already on `staging`.** The PR from step 1 is still open when the workflow runs, so its commits land in the _next_ beta's notes. If this beta's notes must include them, merge the step 1 PR before step 2 instead; you then need a second `dev` → `staging` PR after step 3 to carry the version bump.
- **Re-running `Create Beta Release` before the version PR is merged is safe**: it computes the same version and recreates the tag and release. After the version reaches `staging`, a re-run bumps to the next beta number.
- **The tag is created before the version commit exists**, so `v<version>` points at the `staging` commit the workflow started from.
- **`gh` may be blocked by the org's SAML SSO.** Use the GitHub UI, or authorize the CLI with `gh auth refresh -h github.com`.

## Troubleshooting

| Symptom                                                          | Cause and fix                                                                                                                                                                                            |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Create Beta Release` does not start, or its job is skipped      | It must run from `staging` (`if: github.ref == 'refs/heads/staging'`).                                                                                                                                   |
| `Create Beta Release` fails                                      | Read the failing step's log. Common ones are `pnpm install --frozen-lockfile` (lockfile out of date on `staging`) and the build.                                                                         |
| No **Open the release PR** link in the summary                   | If branch `release/update-beta-version-<version>` exists, open a PR from it into `dev` by hand, titled `chore(release): v<version> [BETA #<n>]`.                                                         |
| Required **zizmor** check stuck at "Waiting for workflow to run" | A commit message on the PR contains the skip-CI marker (`[skip` + ` ci]`), anywhere in the text. Push a commit without it, e.g. `git commit --allow-empty -m "chore(release): trigger required checks"`. |
| "Review required" blocks the merge                               | The target branch needs one approving review from someone with write access. Ask a teammate.                                                                                                             |
| `Publish to NPM` is skipped                                      | You did not type exactly `PUBLISH`, or ran it from a branch other than `staging` or `main`.                                                                                                              |
| `ERROR: Current version (...) is not a beta version`             | The version bump has not reached `staging` yet: merge the `dev` → `staging` PR (step 4).                                                                                                                 |
| Publish says the version already exists on npm                   | Same cause as above, or that beta was already published. Check `package.json` on `staging`.                                                                                                              |
| `Unable to authenticate`, `404 Not Found`, `ENEEDAUTH`           | npm Trusted Publishing does not match the run. See the Trusted Publishing section in [RELEASE_WORKFLOW.md](./RELEASE_WORKFLOW.md). Do not rename `publish-npm.yml`.                                      |
