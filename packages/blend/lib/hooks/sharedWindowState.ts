/**
 * State shared by every copy of Blend on the page. Micro-frontends can each
 * bundle their own copy, so module scope is not enough for anything that
 * describes the one `<html>` / `<body>` they all share.
 *
 * Other Blend releases read and write the same object. Once a key has shipped,
 * its shape may only gain optional fields; any other change needs a new
 * version suffix on the key.
 */
export const getSharedWindowState = <T>(key: string, create: () => T): T => {
    const host = window as unknown as Record<symbol, T | undefined>
    return (host[Symbol.for(`@juspay/blend-design-system/${key}`)] ??= create())
}
