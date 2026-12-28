# Release Guide

Step-by-step for releasing `@juspay/blend-design-system`: a **beta** (npm `beta` tag) and a **stable** release (npm `latest` tag). For the background (versioning model, Trusted Publishing) see [RELEASE_WORKFLOW.md](./RELEASE_WORKFLOW.md).

`blend-native` is released separately with the `Publish Native to NPM` workflow; this guide does not cover it.

## How it works

- Code moves `dev` → `staging` → `main`.
- Betas are cut and published from `staging`; stables are promoted from `staging` and published from `main`.
- Org policy blocks the GitHub Actions bot from opening PRs. The release workflows push a branch and put an **👉 Open the release PR** link at the top of the run's **Summary** page, with base, title, body, labels and assignee prefilled. You click it and create the PR.
- **`dev` → `staging` and anything into `main`: always _Create a merge commit_.** Never squash them: the branches diverge and the next sync shows the same commits again.

---

## Beta release

Example: `0.0.39-beta.5` → `0.0.39-beta.6`. Two PRs, two workflow runs.

| Step | What                                                     | Where                              |
| ---- | -------------------------------------------------------- | ---------------------------------- |
| 1    | Open PR `dev` → `staging`, **do not merge yet**          | Pull requests                      |
| 2    | Run `Create Beta Release`                                | Actions, from `staging`            |
| 3    | Open the version PR from the run summary, merge to `dev` | Link at the top of the run summary |
| 4    | Merge the PR from step 1                                 | Merge commit                       |
| 5    | Run `Publish to NPM`                                     | Actions, from `staging`            |
| 6    | Check npm                                                | Terminal                           |

### 1. Open the `dev` → `staging` PR (leave it open)

New PR, **base: `staging`**, **compare: `dev`**, e.g. `chore: sync dev to staging`. Do not merge it yet: it picks up the version bump in step 3, so one PR covers both.

### 2. Run `Create Beta Release`

Actions → **Create Beta Release** → **Run workflow**, **Use workflow from: `staging`**.

| Input                           | Next beta of the same version (`beta.5` → `beta.6`) | First beta of a new version, or first beta after a stable        |
| ------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------- |
| Increment existing beta version | ✅ checked                                          | unchecked                                                        |
| Version bump type               | ignored                                             | `patch`, `minor` or `major` (`0.0.39` + patch → `0.0.40-beta.0`) |

Wait for it to finish green. It has bumped the version, generated the changelog, pushed tag `v<version>`, created the GitHub pre-release and pushed branch `release/update-beta-version-<version>`.

### 3. Open and merge the version PR

On the run's **Summary** page, click **👉 Open the release PR** (base `dev`).

- **Files changed** should be only `packages/blend/package.json` and `docs/CHANGELOG.md`. `CHANGELOG.md` showing many deleted lines is normal: it is rewritten with only the newest release's notes.
- More than 1 commit is normal: the branch starts from `staging`, which has merge commits `dev` does not.
- **Create pull request**, wait for checks, get one approval, merge into `dev`.

### 4. Merge the `dev` → `staging` PR from step 1

It now also contains the version bump. **Create a merge commit**.

### 5. Run `Publish to NPM`

Actions → **Publish to NPM** → **Run workflow**, **Use workflow from: `staging`**, type `PUBLISH`. From `staging` it publishes under `beta`.

### 6. Check npm

**The run can go green a few minutes before npm shows the version** (about 10 minutes has been seen). Wait, then:

```bash
npm view @juspay/blend-design-system dist-tags
```

`beta` should show the new version.

---

## Stable release

Example: `0.0.39-beta.6` → `0.0.39`. Promote the **latest published beta** that has been tested.

| Step | What                                                         | Where                              |
| ---- | ------------------------------------------------------------ | ---------------------------------- |
| 1    | Make sure `staging` has everything and its beta is published | Branches, npm                      |
| 2    | Run `Promote Beta to Stable`                                 | Actions, from `staging`            |
| 3    | Open the release PR from the run summary                     | Link at the top of the run summary |
| 4    | Merge it into `main`                                         | Merge commit                       |
| 5    | Run `Publish to NPM`                                         | Actions, from `main`               |
| 6    | Check npm                                                    | Terminal                           |
| 7    | Bring the stable version back to `dev` and `staging`         | Two PRs                            |

### 1. Check `staging`

- `packages/blend/package.json` on `staging` is the beta you want to promote (`X.Y.Z-beta.N`).
- That beta is on npm (`npm view @juspay/blend-design-system@X.Y.Z-beta.N version`). The workflow only warns if it is not.
- If `dev` has commits that should ship (including workflow fixes), merge `dev` → `staging` first, then publish a new beta and promote that one.

### 2. Run `Promote Beta to Stable`

Actions → **Promote Beta to Stable** → **Run workflow**:

- **Use workflow from: `staging`**
- **Type "PROMOTE" to confirm:** exactly `PROMOTE` (anything else, or another branch, skips the job)

Wait for it to finish green. It sets the version to `X.Y.Z`, writes the stable changelog (since the last stable tag), builds, creates tag `vX.Y.Z` and GitHub release **Release vX.Y.Z**, and pushes branch `release/promote-to-stable-X.Y.Z`.

### 3. Open the release PR into `main`

On the run's **Summary** page, click **👉 Open the release PR**. Check **base `main`** ← **compare `release/promote-to-stable-X.Y.Z`**, title `chore(release): vX.Y.Z [STABLE]`, then **Create pull request**.

It can show 100+ commits and hundreds of files: everything since the last stable. That is expected.

### 4. Merge into `main`

- **"This branch is out-of-date with the base branch":** `main` has merge commits `staging` does not. Click **Update branch** (merge). It adds a merge commit, changes no files, and re-runs the checks.
- Wait for all checks, including **zizmor**, get an approval if asked, then **Create a merge commit**.

### 5. Run `Publish to NPM`

Actions → **Publish to NPM** → **Run workflow**, **Use workflow from: `main`**, type `PUBLISH`. From `main` it publishes under `latest`. It refuses if the version on `main` still contains `-beta` (step 4 not merged).

### 6. Check npm

Allow a few minutes after the run goes green, then:

```bash
npm view @juspay/blend-design-system dist-tags
```

`latest` should show `X.Y.Z`.

### 7. Bring the stable version back to `dev` and `staging`

1. PR **base `dev`** ← **compare `release/promote-to-stable-X.Y.Z`**, title e.g. `chore(release): sync vX.Y.Z back to dev`. Merge it.
2. PR **base `staging`** ← **compare `dev`**. **Create a merge commit**.

Why: `dev` and `staging` otherwise keep saying `X.Y.Z-beta.N`. Then a next beta run with **Increment** checked would produce `X.Y.Z-beta.N+1`, a beta of an already-released version, and the next stable PR shows "out-of-date" again. After this step, the next beta is `Increment` unchecked + `patch` (→ `X.Y.Z+1-beta.0`).

---

## Things to know

- **The changelog only lists commits already on `staging`** when the workflow runs. In the beta flow the step 1 PR is still open, so its commits land in the _next_ beta's notes. If this beta's notes must include them, merge the step 1 PR before step 2; you then need a second `dev` → `staging` PR after step 3 to carry the version bump.
- **Re-running `Create Beta Release` before the version PR is merged is safe**: same version, tag and release are recreated. After the version reaches `staging`, a re-run bumps to the next beta.
- **Tags point at the `staging` commit the workflow started from**, not at the version bump commit.
- **`gh` may be blocked by the org's SAML SSO.** Use the GitHub UI, or authorize the CLI with `gh auth refresh -h github.com`.

## Troubleshooting

| Symptom                                                          | Cause and fix                                                                                                                                                                                            |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A release workflow does not start, or its job is skipped         | `Create Beta Release` and `Promote Beta to Stable` must run from `staging`; Promote also needs exactly `PROMOTE`.                                                                                        |
| A release workflow fails                                         | Read the failing step's log. Common ones are `pnpm install --frozen-lockfile` (lockfile out of date on `staging`) and the build.                                                                         |
| No **Open the release PR** link in the summary                   | If the `release/...` branch exists, open a PR from it by hand: into `dev` for a beta, into `main` for a stable.                                                                                          |
| Required **zizmor** check stuck at "Waiting for workflow to run" | A commit message on the PR contains the skip-CI marker (`[skip` + ` ci]`), anywhere in the text. Push a commit without it, e.g. `git commit --allow-empty -m "chore(release): trigger required checks"`. |
| "Review required" blocks the merge                               | The target branch needs one approving review from someone with write access. Ask a teammate.                                                                                                             |
| "This branch is out-of-date with the base branch"                | Click **Update branch** (merge). Step 7 of the stable release prevents it next time.                                                                                                                     |
| `Publish to NPM` is skipped                                      | You did not type exactly `PUBLISH`, or ran it from a branch other than `staging` or `main`.                                                                                                              |
| `ERROR: Current version (...) is not a beta version`             | Running from `staging` but the version bump has not reached `staging`: merge the `dev` → `staging` PR.                                                                                                   |
| `ERROR: Current version (...) is a beta version!`                | Running from `main` before the stable release PR is merged.                                                                                                                                              |
| Publish says the version already exists on npm                   | The version on the branch was already published. Check `packages/blend/package.json` on that branch.                                                                                                     |
| Run is green but npm still shows the old version                 | npm can lag by several minutes. Wait and check again before re-running anything.                                                                                                                         |
| `Unable to authenticate`, `404 Not Found`, `ENEEDAUTH`           | npm Trusted Publishing does not match the run. See the Trusted Publishing section in [RELEASE_WORKFLOW.md](./RELEASE_WORKFLOW.md). Do not rename `publish-npm.yml`.                                      |
