export {}

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string
                email: string
                role: string
                displayName: string
                organizationId?: string
                authMethod: 'jwt' | 'api_key'
                /** `type` claim of the presented JWT; unset for API keys. */
                tokenType?: 'access' | 'refresh' | 'cli_export'
                /** `scope` claim of the presented JWT: `cli` for CLI sessions. */
                tokenScope?: 'cli'
            }
        }
    }
}
