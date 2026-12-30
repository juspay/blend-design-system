#!/usr/bin/env node
// Generates, checks and stamps @juspay/rescript-blend from the blend package in this repo.
//
//   generate   build src/ from packages/blend (build it first), compile it, report API changes
//     --blend <tgz>       bind this package instead of packing ../blend
//     --baseline <tgz>    name baseline instead of the newest published @juspay/rescript-blend
//     --release           publishing: bind the npm blend if this version is already there, use the
//                         newest baseline that is not ahead of it, and compare with `latest` too
//     --blend-version <v> bind this published blend version instead of the one in packages/blend
//     --fail-on-removed   exit 1 when a published type path no longer exists
//   stamp      turn package.json into the publishable manifest (CI only; do not commit the result)
//     --rerelease         same blend version, next `-N` suffix
//     --blend-version <v> with --rerelease: re-release this published blend version
//   explain    say whether the pull request or its base branch causes a problem (CI only)
//     --failed              generate or stamp failed for the pull request
//     --base-name <branch>  --base-removed <json>   the base branch and its .work/removed.json;
//                           `null` in the file: generation fails there; no file: not known
//   update     move to the newest published generator; the blend version behind the lockfile follows
//     --bindgen <v> --blend <v>   use these versions instead of asking npm (they may not go back)
//
// src/ is never committed. Type names must stay stable for consumers, and bindgen keeps them stable
// by reading the previous output and its .bindgen-manifest.json, so every run starts from the package
// consumers have installed: the newest one on npm. static/ holds the hand-written modules.

import { execFileSync } from 'node:child_process'
import {
    appendFileSync,
    cpSync,
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    rmSync,
    writeFileSync,
} from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const BLEND_DIR = join(ROOT, '..', 'blend')
const SRC = join(ROOT, 'src')
const WORK = join(ROOT, '.work')
const REMOVED = join(WORK, 'removed.json')
const STATIC = join(ROOT, 'static')
const PKG_PATH = join(ROOT, 'package.json')
const BLEND = '@juspay/blend-design-system'
const BINDGEN = '@juspay/rescript-bindgen'
const NAME = '@juspay/rescript-blend'
const MANIFEST = '.bindgen-manifest.json'

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const writeJson = (path, value) =>
    writeFileSync(path, JSON.stringify(value, null, 4) + '\n')
const run = (cmd, args, cwd = ROOT) =>
    execFileSync(cmd, args, { cwd, stdio: 'inherit' })
const capture = (cmd, args, cwd = ROOT) =>
    execFileSync(cmd, args, { cwd, encoding: 'utf8' }).trim()
const npmView = (...args) =>
    JSON.parse(capture('npm', ['view', ...args, '--json']) || 'null')

/** `X.Y.Z[-beta.B][-N]`. Not semver order: here `0.0.39-1` is a re-release, so it is newer than `0.0.39`. */
export function compareVersions(a, b) {
    const parse = (version) => {
        const m = /^(\d+)\.(\d+)\.(\d+)(?:-beta(?:\.(\d+))?)?(?:-(\d+))?$/.exec(
            version
        )
        if (!m) throw new Error(`Unexpected version format: ${version}`)
        const beta = version.includes('-beta') ? Number(m[4] ?? 0) : Infinity
        return [+m[1], +m[2], +m[3], beta, Number(m[5] ?? 0)]
    }
    const [x, y] = [parse(a), parse(b)]
    const i = x.findIndex((n, k) => n !== y[k])
    return i < 0 ? 0 : x[i] < y[i] ? -1 : 1
}
const newest = (versions) => [...versions].sort(compareVersions).at(-1)

// Published before the generator existed, so they can never be a baseline.
const LEGACY = ['1.0.0', '1.0.2']

/** What a release of `blendVersion` builds on. A beta that is ahead has names this line never had.
 *  `publishedAt` maps versions to their npm publish time. npm keeps unpublished versions in it, and
 *  those cannot be downloaded, so only the ones in `published` count. */
export function releaseBaselines(blendVersion, publishedAt, published, latest) {
    const notAhead = (v) =>
        compareVersions(
            v.replace(/(-beta(?:\.\d+)?)?(-\d+)?$/, '$1'),
            blendVersion
        ) <= 0
    const baseline = newest(
        published.filter((v) => !LEGACY.includes(v) && notAhead(v))
    )
    // A `latest` that came out after the baseline can have names the baseline lacks. An older one was
    // already compared when the baseline was released, so accepted removals are not reported again.
    const newer =
        notAhead(latest) &&
        Date.parse(publishedAt[latest]) > Date.parse(publishedAt[baseline])
    return newer ? [baseline, latest] : [baseline]
}

/** Next binding-only re-release of `base`, e.g. `0.0.39` -> `0.0.39-1`. `everPublished` includes
 *  unpublished versions, because npm never lets a version number be used again. */
export function nextRerelease(base, everPublished) {
    const taken = everPublished
        .filter((v) => v.startsWith(`${base}-`))
        .map((v) => v.slice(base.length + 1))
        .filter((rest) => /^\d+$/.test(rest))
        .map(Number)
    return `${base}-${Math.max(0, ...taken) + 1}`
}

/** The version to publish for `blendVersion`, and whether it is already out. */
export function planStamp({
    blendVersion,
    rerelease,
    published,
    everPublished,
}) {
    if (!rerelease && LEGACY.includes(blendVersion))
        throw new Error(
            `${NAME}@${blendVersion} is an old package from before the generator, so bindings for blend ${blendVersion} cannot use that version. Release blend under another version.`
        )
    const version = rerelease
        ? nextRerelease(blendVersion, everPublished)
        : blendVersion
    const exists = published.includes(version)
    if (!exists && everPublished.includes(version))
        throw new Error(
            `${NAME}@${version} was unpublished and npm does not allow that version again. Publish blend with skip_rescript, then run rescript_rerelease for the bindings.`
        )
    return { version, exists }
}

/** dist-tag for a re-release of a chosen blend version. Only a version at least as new as the one
 *  `latest` or `beta` points at may move that tag; an older line gets `backport`. */
export function rereleaseTag(version, distTags) {
    const tag = version.includes('-beta') ? 'beta' : 'latest'
    const current = distTags[tag]
    return !current || compareVersions(version, current) >= 0 ? tag : 'backport'
}

/** The pins to move, or null when the generator is current: a new blend version alone needs no update. */
export function planUpdate(pins, newestPins) {
    const newer = (name) => compareVersions(newestPins[name], pins[name]) > 0
    if (!newer(BINDGEN)) return null
    return Object.fromEntries(
        [BINDGEN, BLEND].filter(newer).map((name) => [name, newestPins[name]])
    )
}

/** Every top-level `Module` and `Module.name` a consumer can write; a generic is keyed by its arity. */
export function publicPaths(files) {
    const paths = new Set()
    const decl =
        /^(?:@\S+(?:\([^)]*\))?\s+)*(?:type|and|module|external|let)\s+(?:rec\s+)?([A-Za-z_]\w*)(?:<([^>]*)>)?/gm
    for (const [file, text] of Object.entries(files)) {
        const module = basename(file, '.res')
        paths.add(module)
        for (const [, name, params] of text.matchAll(decl))
            paths.add(
                `${module}.${name}${params ? `<${params.split(',').map(() => '_')}>` : ''}`
            )
    }
    return paths
}
const readRes = (dir) =>
    Object.fromEntries(
        readdirSync(dir, { recursive: true })
            .filter((f) => f.endsWith('.res'))
            .map((f) => [f, readFileSync(join(dir, f), 'utf8')])
    )

export function renderReport({ version, baselines, before, after }) {
    const was = new Set(before.flatMap((files) => [...publicPaths(files)]))
    const now = publicPaths(after)
    const removed = [...was].filter((p) => !now.has(p)).sort()
    const added = [...now].filter((p) => !was.has(p)).sort()
    const changed = Object.keys(after).filter((f) => after[f] !== before[0][f])
    const list = (title, items) =>
        items.length === 0
            ? []
            : [
                  `<details><summary>${title} (${items.length})</summary>`,
                  '',
                  ...items.slice(0, 200).map((p) => `- \`${p}\``),
                  ...(items.length > 200
                      ? [`- … and ${items.length - 200} more`]
                      : []),
                  '',
                  '</details>',
                  '',
              ]
    const markdown = [
        `## ReScript bindings for blend ${version}`,
        '',
        `Generated and compiled. Compared with the published ${baselines.map((v) => `\`${NAME}@${v}\``).join(' and ')}:`,
        '',
        removed.length === 0
            ? '- No published type path was removed.'
            : `- ⚠️ **${removed.length} published type paths were removed.** ReScript apps using them will stop compiling.`,
        `- ${added.length} type paths added, ${changed.length} files changed.`,
        '',
        ...list('Removed type paths', removed),
        ...list('Added type paths', added),
        ...list('Changed files', changed),
    ].join('\n')
    return { removed, markdown }
}

/** Who causes a problem: `pr`, only the `base` branch, or `none`. Bindings are compared with npm, so
 *  a type removed by an earlier PR is missing in every later one until the next release. A list is
 *  the removed type paths, null means generation failed, and undefined (base only) means not known. */
export function explainProblem({ removed, baseRemoved, baseName }) {
    const base = `\`${baseName}\``
    const unsure = `This may come from an earlier change on ${base}.`
    const impact =
        'It does not block this PR, but it stops the next npm release until it is fixed.'
    if (removed === null) {
        if (baseRemoved === null)
            return {
                problem: 'base',
                text: `generation fails on this PR and also on ${base} without it. ${impact}`,
            }
        return {
            problem: 'pr',
            text: baseRemoved
                ? `generation fails on this PR but works on ${base}. ${impact}`
                : `generation failed. ${unsure} ${impact}`,
        }
    }
    if (removed.length === 0) return { problem: 'none', text: '' }

    const breaks =
        'ReScript apps using them will stop compiling. It does not block this PR, but the next npm release stops on it.'
    if (!baseRemoved)
        return {
            problem: 'pr',
            text: `${removed.length} published type path(s) are missing, compared with the version on npm. ${unsure} ${breaks}`,
        }
    const own = removed.filter((p) => !baseRemoved.includes(p))
    const old = removed.length - own.length
    const already = `already missing on ${base}, compared with the version on npm`
    if (own.length === 0)
        return {
            problem: 'base',
            text: `this PR removes no published type path. ${old} path(s) are ${already}.`,
        }
    const names = own.slice(0, 20).map((p) => `\`${p}\``)
    if (own.length > 20) names.push(`and ${own.length - 20} more`)
    return {
        problem: 'pr',
        text: `this PR removes ${own.length} published type path(s): ${names.join(', ')}. ${breaks}${old ? ` ${old} more path(s) are ${already}.` : ''}`,
    }
}

/** Unpack an npm tarball into `dir` and return its package folder. */
function unpack(tarball, dir) {
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir, { recursive: true })
    run('tar', ['-xzf', resolve(tarball), '-C', dir])
    return join(dir, 'package')
}
/** `npm pack` a folder or registry spec into .work and return the tarball path. */
function pack(spec) {
    const result = JSON.parse(
        capture('npm', [
            'pack',
            spec,
            '--ignore-scripts',
            '--json',
            '--pack-destination',
            WORK,
        ])
    )
    const [{ filename }] = Object.values(result) // an array up to npm 11, keyed by name from npm 12
    return join(WORK, filename)
}

const localBlendVersion = () =>
    readJson(join(BLEND_DIR, 'package.json')).version
const publishedVersions = (name) => [npmView(name, 'versions')].flat()
const requirePublishedBlend = (version) => {
    if (!publishedVersions(BLEND).includes(version))
        throw new Error(
            `${BLEND}@${version} is not on npm, so there is nothing to re-release.`
        )
}
const setOutputs = (outputs) => {
    if (process.env.GITHUB_OUTPUT)
        appendFileSync(
            process.env.GITHUB_OUTPUT,
            Object.entries(outputs)
                .map(([key, value]) => `${key}=${value}\n`)
                .join('')
        )
}
const publishTimes = (name) => {
    const { created, modified, ...times } = npmView(name, 'time')
    return times
}

function generate({ blend, blendVersion, baseline, release, failOnRemoved }) {
    if (blendVersion) requirePublishedBlend(blendVersion)
    rmSync(WORK, { recursive: true, force: true })
    mkdirSync(WORK, { recursive: true })

    // The branch can be ahead of a version that is already out. Consumers get that npm version, so bind it.
    const wanted = blendVersion ?? localBlendVersion()
    const onNpm =
        blendVersion ||
        (release && !blend && publishedVersions(BLEND).includes(wanted))
    if (onNpm) blend = pack(`${BLEND}@${wanted}`)

    if (!blend && !existsSync(join(BLEND_DIR, 'dist', 'main.d.ts')))
        throw new Error(
            `packages/blend is not built. Run: pnpm --filter ${BLEND} build`
        )
    const blendTarball = blend ? resolve(blend) : pack(BLEND_DIR)

    // The lockfile pins what blend's types depend on (Highcharts and others). A workspace link would
    // resolve those from pnpm instead and change the output, so blend is installed as a real package.
    run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'])
    run('npm', [
        'install',
        '--no-save',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        blendTarball,
    ])
    const version = readJson(
        join(ROOT, 'node_modules', BLEND, 'package.json')
    ).version

    let tarballs = baseline && [resolve(baseline)]
    if (!tarballs) {
        const { latest, beta } = npmView(NAME, 'dist-tags')
        const versions = release
            ? releaseBaselines(
                  version,
                  publishTimes(NAME),
                  publishedVersions(NAME),
                  latest
              )
            : [newest([latest, beta].filter(Boolean))]
        tarballs = versions.map((v) => pack(`${NAME}@${v}`))
    }
    const bases = tarballs.map((t, i) => unpack(t, join(WORK, `baseline-${i}`)))
    const baselines = bases.map(
        (b) => readJson(join(b, 'package.json')).version
    )
    const [base] = bases
    // Without the manifest bindgen would name everything from scratch and break consumers.
    if (!existsSync(join(base, 'src', MANIFEST)))
        throw new Error(
            `${NAME}@${baselines[0]} ships no src/${MANIFEST}, so type names cannot be kept stable.`
        )
    rmSync(SRC, { recursive: true, force: true })
    cpSync(join(base, 'src'), SRC, { recursive: true })

    const summaryPath = join(WORK, 'bindgen-summary.json')
    run(join(ROOT, 'node_modules', '.bin', 'rescript-bindgen'), [
        '--pkg',
        `${BLEND}@${version}`,
        '--node-modules',
        join(ROOT, 'node_modules'),
        '--no-install',
        '--out',
        SRC,
        '--project',
        ROOT,
        '--webapi',
        // Blend's xrange chart data uses fields declared in this Highcharts module.
        '--augment',
        'highcharts/modules/xrange',
        '--report',
        '--json-summary',
        summaryPath,
        '--clean',
        '--yes',
    ])
    const broken = readJson(summaryPath).components.broken
    if (broken > 0)
        throw new Error(`${broken} component(s) are broken; see src/_REPORT.md`)

    cpSync(STATIC, SRC, { recursive: true })
    const rescript = join(ROOT, 'node_modules', '.bin', 'rescript')
    run(rescript, ['format'])
    run(rescript, ['build'])

    const { removed, markdown } = renderReport({
        version,
        baselines,
        before: bases.map((b) => readRes(join(b, 'src'))),
        after: readRes(SRC),
    })
    writeFileSync(join(WORK, 'report.md'), markdown)
    writeJson(REMOVED, removed)
    if (process.env.GITHUB_STEP_SUMMARY)
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + '\n')
    console.log('\n' + markdown)
    setOutputs({ removed: removed.length })
    if (removed.length > 0) {
        if (process.env.GITHUB_ACTIONS)
            console.log(
                `::warning title=ReScript bindings::${removed.length} published type paths were removed. See the job summary.`
            )
        if (failOnRemoved) process.exitCode = 1
    }
}

function stamp({ rerelease, blendVersion: chosen }) {
    if (chosen && !rerelease)
        throw new Error('--blend-version needs --rerelease.')
    const blendVersion = chosen ?? localBlendVersion()
    if (rerelease) requirePublishedBlend(blendVersion)
    const { version, exists } = planStamp({
        blendVersion,
        rerelease,
        published: publishedVersions(NAME),
        everPublished: Object.keys(publishTimes(NAME)),
    })
    const pkg = readJson(PKG_PATH)
    delete pkg.private
    delete pkg.devDependencies
    delete pkg.scripts
    writeJson(PKG_PATH, {
        ...pkg,
        version,
        dependencies: { [BLEND]: blendVersion },
    })
    // Without a chosen version the workflow uses the tag of the branch it runs on.
    const tag = chosen ? rereleaseTag(version, npmView(NAME, 'dist-tags')) : ''
    setOutputs({ version, exists, tag })
    console.log(
        `${NAME}@${version}${exists ? ' (already published)' : ''}${tag && ` [${tag}]`} -> ${BLEND}@${blendVersion}`
    )
}

function explain({ failed, baseName, baseRemoved }) {
    const { problem, text } = explainProblem({
        removed: failed ? null : readJson(REMOVED),
        baseRemoved: existsSync(baseRemoved)
            ? readJson(baseRemoved)
            : undefined,
        baseName,
    })
    setOutputs({ problem, text })
    if (problem === 'none') return
    if (process.env.GITHUB_STEP_SUMMARY)
        appendFileSync(
            process.env.GITHUB_STEP_SUMMARY,
            `\n**ReScript bindings:** ${text}\n`
        )
    console.log(`::warning title=ReScript bindings::${text}`)
}

function update(chosen) {
    const pkg = readJson(PKG_PATH)
    const target = (name) => {
        if (chosen[name] !== undefined) return chosen[name]
        const { latest, beta } = npmView(name, 'dist-tags')
        return newest([latest, beta].filter(Boolean))
    }
    const pins = planUpdate(pkg.devDependencies, {
        [BINDGEN]: target(BINDGEN),
        [BLEND]: target(BLEND),
    })
    if (!pins) {
        if (chosen[BINDGEN])
            throw new Error(`${chosen[BINDGEN]} is not a newer ${BINDGEN}.`)
        setOutputs({ changed: false })
        return console.log(`${BINDGEN} is up to date.`)
    }
    for (const [name, target] of Object.entries(pins))
        console.log(`${name}: ${pkg.devDependencies[name]} -> ${target}`)
    Object.assign(pkg.devDependencies, pins)
    setOutputs({
        changed: true,
        bindgen: pkg.devDependencies[BINDGEN],
        blend: pkg.devDependencies[BLEND],
    })
    writeJson(PKG_PATH, pkg)
    run('npm', [
        'install',
        '--package-lock-only',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
    ])
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    const [command, ...args] = process.argv.slice(2)
    const value = (flag) =>
        args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined
    if (command === 'generate')
        generate({
            blend: value('--blend'),
            blendVersion: value('--blend-version'),
            baseline: value('--baseline'),
            release: args.includes('--release'),
            failOnRemoved: args.includes('--fail-on-removed'),
        })
    else if (command === 'stamp')
        stamp({
            rerelease: args.includes('--rerelease'),
            blendVersion: value('--blend-version'),
        })
    else if (command === 'explain')
        explain({
            failed: args.includes('--failed'),
            baseName: value('--base-name'),
            baseRemoved: value('--base-removed'),
        })
    else if (command === 'update')
        update({ [BINDGEN]: value('--bindgen'), [BLEND]: value('--blend') })
    else {
        console.error('Usage: bindings.mjs <generate|stamp|explain|update>')
        process.exitCode = 1
    }
}
