import os from 'node:os'

export const resolveMaxWorkers = (
    env: NodeJS.ProcessEnv = process.env,
    totalMemBytes: number = os.totalmem(),
    cpuCount: number = os.availableParallelism()
): number | undefined => {
    const rawCi = env.CI?.trim().toLowerCase()
    const isCi = Boolean(rawCi) && rawCi !== 'false' && rawCi !== '0'
    if (isCi) return undefined

    const totalMemGiB = totalMemBytes / 1024 ** 3
    // Leave half the host's logical cores free for concurrent editors/agents
    // and avoid starving jsdom waitFor timers.
    const cpuCap = Math.max(1, Math.floor(cpuCount / 2))
    // Each jsdom worker thread retains ~350-380 MB (measured at 4-6 workers);
    // cap at 4 on <=16 GiB machines so concurrent agents avoid swap thrashing.
    const memCap = totalMemGiB <= 16 ? 4 : 6
    return Math.min(cpuCap, memCap)
}
