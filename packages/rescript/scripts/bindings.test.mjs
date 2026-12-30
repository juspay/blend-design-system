import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
    compareVersions,
    explainProblem,
    nextRerelease,
    planStamp,
    planUpdate,
    publicPaths,
    releaseBaselines,
    renderReport,
    rereleaseTag,
} from './bindings.mjs'

test('versions sort beta < stable < re-release', () => {
    const order = [
        '0.0.39-beta',
        '0.0.39-beta.5',
        '0.0.39-beta.5-1',
        '0.0.39-beta.10',
        '0.0.39',
        '0.0.39-1',
        '0.0.40-beta.0',
    ]
    assert.deepEqual([...order].reverse().sort(compareVersions), order)
})

test('re-release takes the next free suffix of that exact version', () => {
    assert.equal(
        nextRerelease('0.0.39', ['0.0.39', '0.0.39-beta.5-1']),
        '0.0.39-1'
    )
    assert.equal(
        nextRerelease('0.0.39', ['0.0.39-1', '0.0.39-10']),
        '0.0.39-11'
    )
    assert.equal(nextRerelease('0.0.40-beta.0', []), '0.0.40-beta.0-1')
})

test('a legacy 1.x version is an error, not "already published"', () => {
    const published = ['0.0.39', '1.0.0', '1.0.2']
    for (const blendVersion of ['1.0.0', '1.0.2'])
        assert.throws(
            () =>
                planStamp({
                    blendVersion,
                    published,
                    everPublished: published,
                }),
            /another version/
        )
    const plan = {
        blendVersion: '0.0.39',
        published,
        everPublished: published,
    }
    assert.deepEqual(planStamp(plan), { version: '0.0.39', exists: true })
    assert.deepEqual(planStamp({ ...plan, rerelease: true }), {
        version: '0.0.39-1',
        exists: false,
    })
})

test('re-releasing an older version never moves latest or beta back', () => {
    const tags = { latest: '0.0.40', beta: '0.0.41-beta.1' }
    assert.equal(rereleaseTag('0.0.40-1', tags), 'latest')
    assert.equal(rereleaseTag('0.0.39-2', tags), 'backport')
    assert.equal(rereleaseTag('0.0.41-beta.1-1', tags), 'beta')
    assert.equal(rereleaseTag('0.0.41-beta.0-1', tags), 'backport')
})

test('a new blend version alone is not a generator update', () => {
    const bindgen = '@juspay/rescript-bindgen'
    const blend = '@juspay/blend-design-system'
    const pins = { [bindgen]: '1.4.0-beta.12', [blend]: '0.0.39' }
    assert.equal(planUpdate(pins, { ...pins, [blend]: '0.0.40-beta.0' }), null)
    const both = { [bindgen]: '1.4.0-beta.13', [blend]: '0.0.40-beta.0' }
    assert.deepEqual(planUpdate(pins, both), both)
    assert.deepEqual(planUpdate(pins, { ...pins, [bindgen]: '1.4.0' }), {
        [bindgen]: '1.4.0',
    })
    // the updater's push job passes versions in: anything but an exact version throws
    for (const bad of ['latest', '^1.5.0', '1.5.0\n', 'https://x.test/a.tgz'])
        assert.throws(
            () => planUpdate(pins, { ...pins, [bindgen]: bad }),
            /Unexpected version format/
        )
})

test('public paths cover types, attributes, recursion and modules', () => {
    const paths = publicPaths({
        'A.res':
            'type t = int\n@unboxed type u = Str(string)\n@tag("kind") type v = X\ntype rec r = {a: s}\nand s = int\nmodule M = B.M\n  type nested = int\n',
    })
    assert.deepEqual(
        [...paths],
        ['A', 'A.t', 'A.u', 'A.v', 'A.r', 'A.s', 'A.M']
    )
})

test('report lists removed paths', () => {
    const { removed, markdown } = renderReport({
        version: '1.0.0',
        baselines: ['0.9.0'],
        before: [
            { 'A.res': 'type x = int\ntype y = int\n', 'Types/Gone.res': '' },
        ],
        after: { 'A.res': 'type x = int\n' },
    })
    assert.deepEqual(removed, ['A.y', 'Gone'])
    assert.match(markdown, /2 published type paths were removed/)
})

test('changing the number of type parameters removes the old path', () => {
    const paths = publicPaths({
        'A.res': 'type t<\'a> = X(\'a)\nexternal f: int => int = "f"\n',
    })
    assert.deepEqual([...paths], ['A', 'A.t<_>', 'A.f'])
})

test('a release never builds on a version that is ahead of it', () => {
    const baselines = (version, times, latest) =>
        releaseBaselines(version, times, Object.keys(times), latest)
    const at = {
        '1.0.2': '2025-01-01',
        '0.0.39': '2026-01-01',
        '0.0.40-beta.0': '2026-01-02',
    }
    assert.deepEqual(baselines('0.0.39', at, '0.0.39'), ['0.0.39'])
    // `latest` is older than the baseline: removals accepted in beta.0 are not reported again
    assert.deepEqual(baselines('0.0.40-beta.1', at, '0.0.39'), [
        '0.0.40-beta.0',
    ])
    assert.deepEqual(baselines('0.0.40', at, '0.0.39'), ['0.0.40-beta.0'])
    // a stable re-release that came out after the beta is compared too
    const later = { ...at, '0.0.39-1': '2026-01-03' }
    assert.deepEqual(baselines('0.0.39', later, '0.0.39-1'), ['0.0.39-1'])
    assert.deepEqual(baselines('0.0.40-beta.1', later, '0.0.39-1'), [
        '0.0.40-beta.0',
        '0.0.39-1',
    ])
    // the legacy 1.x versions are never a baseline
    assert.deepEqual(baselines('1.1.0-beta.0', at, '0.0.39'), ['0.0.40-beta.0'])
})

test('an unpublished version is never a baseline and its number is never reused', () => {
    // npm keeps unpublished versions in `time` but not in `versions`
    const times = {
        '0.0.39': '2026-01-01',
        '0.0.39-1': '2026-01-02',
        '0.0.39-2': '2026-01-03',
        '0.0.40': '2026-01-04',
    }
    const published = ['0.0.39', '0.0.39-1']
    const everPublished = Object.keys(times)
    assert.deepEqual(releaseBaselines('0.0.39', times, published, '0.0.39-1'), [
        '0.0.39-1',
    ])
    assert.deepEqual(
        planStamp({
            blendVersion: '0.0.39',
            rerelease: true,
            published,
            everPublished,
        }),
        { version: '0.0.39-3', exists: false }
    )
    // the bindings publish last, so this has to fail before blend is out
    assert.throws(
        () => planStamp({ blendVersion: '0.0.40', published, everPublished }),
        /was unpublished/
    )
})

test('a PR is only blamed for what is not already wrong on its base branch', () => {
    const explain = (removed, baseRemoved) =>
        explainProblem({ removed, baseRemoved, baseName: 'dev' })

    assert.equal(explain([], undefined).problem, 'none')

    const inherited = explain(['A.t'], ['A.t'])
    assert.equal(inherited.problem, 'base')
    assert.match(inherited.text, /1 path\(s\) are already missing on `dev`/)

    const both = explain(['A.t', 'B.t'], ['A.t'])
    assert.equal(both.problem, 'pr')
    assert.match(
        both.text,
        /this PR removes 1 published type path\(s\): `B\.t`/
    )
    assert.match(both.text, /1 more path\(s\) are already missing on `dev`/)

    assert.equal(explain(null, null).problem, 'base')
    assert.match(explain(null, null).text, /also on `dev`/)
    assert.equal(explain(null, []).problem, 'pr')
    assert.match(explain(null, []).text, /works on `dev`/)

    // the base result is missing, or its own generation failed: no blame
    for (const [removed, base] of [
        [null, undefined],
        [['A.t'], undefined],
        [['A.t'], null],
    ])
        assert.match(explain(removed, base).text, /may come from an earlier/)
})
