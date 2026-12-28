import { AsyncLocalStorage } from 'node:async_hooks'

/**
 * Organization scope of API-key requests (CWE-863).
 *
 * An API key belongs to one organization, while authorization checks are
 * keyed by user id and would otherwise accept every organization its owner
 * belongs to. `authenticate` opens this scope for API-key requests; membership
 * lookups and ownership checks consult it. JWT sessions have no scope, so
 * every helper here is a no-op for them.
 *
 * The scope cannot protect a route that never consults it. A new route must do
 * one of the following, and `src/test/api-key-scope.test.ts` fails until it does:
 *
 * - authorize through `requireOrganizationMember` / `requireOrganizationRole`
 *   or the branch service, which all read scoped memberships;
 * - call `isOrganizationInScope` before trusting `createdBy` / `requestedBy`
 *   or querying `prisma.member` directly;
 * - use `requireSession` if it acts on the user's own account.
 */
const apiKeyScope = new AsyncLocalStorage<{ organizationId: string }>()

export const runWithApiKeyScope = <T>(
    organizationId: string,
    callback: () => T
): T => apiKeyScope.run({ organizationId }, callback)

export const getScopedOrganizationId = (): string | undefined =>
    apiKeyScope.getStore()?.organizationId

/** Personal resources (no organization) are outside every API key's scope. */
export const isOrganizationInScope = (
    organizationId: string | null | undefined
): boolean => {
    const scopedOrganizationId = getScopedOrganizationId()
    return !scopedOrganizationId || organizationId === scopedOrganizationId
}
