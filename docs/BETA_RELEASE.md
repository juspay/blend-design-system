# Beta Release Guide

How to cut and publish a beta of `@juspay/blend-design-system`. Org policy blocks the GitHub Actions bot from opening pull requests, so the release workflows push their branch and give you a prefilled link: you open the PR. For the full release model (versioning, stable promotion, OIDC publishing) see [RELEASE_WORKFLOW.md](./RELEASE_WORKFLOW.md).

## Why you open the release PRs

`Create Beta Release` and `Promote Beta to Stable` used to open their version PRs with `peter-evans/create-pull-request`. Org policy no longer lets `GITHUB_TOKEN` open PRs, so both workflows now push the branch with `scripts/push-release-branch.sh` and put an **Open the release PR** link at the top of the run summary (also shown as a notice on the run). The link prefills the base, title, body and labels.

## At a glance

| Step | Who      | Where                                                                             |
| ---- | -------- | --------------------------------------------------------------------------------- |
| 1    | You      | PR `dev` to `staging`, merge                                                      |
| 2    | Workflow | Actions: `Create Beta Release`                                                    |
| 3    | You      | Click **Open the release PR** in the run summary, create the PR into `dev`, merge |
| 4    | You      | PR `dev` to `staging`, merge                                                      |
| 5    | Workflow | Actions: `Publish to NPM`, run from `staging`                                     |
| 6    | You      | Install and test `@beta`                                                          |

## Steps

### 1. Get the code onto `staging`

Open a PR from `dev` to `staging` and merge it. Beta releases are cut from whatever is on `staging`.

### 2. Run `Create Beta Release`

Actions, then `Create Beta Release`, then **Run workflow**, with `staging` selected as the branch.

| Input            | First beta of a new version | Next beta of the same version |
| ---------------- | --------------------------- | ----------------------------- |
| `version_type`   | `patch`, `minor` or `major` | ignored                       |
| `increment_beta` | `false`                     | `true`                        |

Example: `staging` is at `0.0.39-beta.2`. With `increment_beta = true` the result is `0.0.39-beta.3`.

### 3. Open the version PR from the run summary

When the run finishes, its summary starts with **Open the release PR**. Click it, check the diff is only `packages/blend/package.json` and `docs/CHANGELOG.md`, click **Create pull request**, and merge it into `dev`.

By then the workflow has bumped the version, generated the changelog, pushed tag `v<version>`, created the GitHub pre-release and pushed branch `release/update-beta-version-<version>`.

If you lose the link, open a PR from that branch into `dev` in the GitHub UI, titled `chore(release): v<version> [BETA #<n>]`.

### 4. Open and merge `dev` to `staging`

This syncs the new version back to `staging`. It is required: `Publish to NPM` reads the version from `package.json` on `staging` and fails if it is not `X.Y.Z-beta.N`.

### 5. Publish

Actions, then `Publish to NPM`, **run from `staging`**, type `PUBLISH` to confirm. Running from `staging` publishes under the `beta` dist-tag.

If the version already exists on npm the workflow skips publishing and says so. See [Troubleshooting](#troubleshooting).

### 6. Verify

```bash
npm view @juspay/blend-design-system dist-tags
```

`beta` should show the new version. Then install it in a scratch project:

```bash
npm install @juspay/blend-design-system@beta
```

## Next beta, or stable

- **Issues found:** fix in `dev`, merge `dev` to `staging`, then repeat from step 2 with `increment_beta = true`.
- **Ready for stable:** run `Promote Beta to Stable` from `staging`. Its run summary has the same **Open the release PR** link, for the `staging` to `main` PR. Open it, merge it, then run `Publish to NPM` from `main`.

## Things to know

- **Do not re-run `Create Beta Release` after the version PR has been merged into `staging`.** It will bump again and give you the next beta number.
- **Re-running before that is safe.** `staging` still has the old version, so the same number is computed, and the workflow deletes and recreates the existing tag and GitHub release for it.
- **The tag is created before the version commit exists**, so `v<version>` points at the `staging` commit the workflow started from, not at the version bump commit.
- **`gh` may be blocked by the org's SAML SSO.** Use the GitHub UI to open PRs, or authorize the CLI first with `gh auth refresh -h github.com`.

## Troubleshooting

| Symptom                                                       | Cause and fix                                                                                                                                                       |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Create Beta Release` does not start, or all jobs are skipped | It must be run from `staging`. The job has `if: github.ref == 'refs/heads/staging'`.                                                                                |
| `Create Beta Release` fails                                   | Read the failing step's log. Common ones are `pnpm install --frozen-lockfile` (lockfile out of date on `staging`) and the build.                                    |
| `Publish to NPM` is skipped                                   | You did not type exactly `PUBLISH`, or you ran it from a branch other than `staging` or `main`.                                                                     |
| `ERROR: Current version (...) is not a beta version`          | The `dev` to `staging` sync (step 4) has not been merged, so `staging` still has the old version.                                                                   |
| `Version already exists on NPM`                               | That beta was already published. Run `Create Beta Release` with `increment_beta = true` and go through the steps again.                                             |
| `Unable to authenticate`, `404 Not Found`, `ENEEDAUTH`        | npm Trusted Publishing does not match the run. See the Trusted Publishing section in [RELEASE_WORKFLOW.md](./RELEASE_WORKFLOW.md). Do not rename `publish-npm.yml`. |
