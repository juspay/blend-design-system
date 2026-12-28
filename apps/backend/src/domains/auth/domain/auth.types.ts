export interface GoogleUserInfo {
    googleId: string
    email: string
    emailVerified: boolean
    displayName?: string
    photoUrl?: string
}

export interface AuthTokens {
    accessToken: string
    refreshToken: string
    expiresIn: number
}

export interface JwtPayload {
    userId: string
    email: string
    role: string
    /** access / refresh = OAuth session; cli_export = short-lived token for `blend-studio login` */
    type?: 'access' | 'refresh' | 'cli_export'
    /**
     * `cli` on the access and refresh tokens of a CLI session. Such a session
     * cannot manage credentials, and its refresh tokens are bound to one device.
     */
    scope?: TokenScope
    /** Set on cli_export tokens so each can be exchanged only once. */
    jti?: string
    exp?: number
}

export type TokenScope = 'cli'

export interface TokenPayload {
    userId: string
    email: string
    role: string
    scope?: TokenScope
}

export interface AuthResponse {
    success: boolean
    data: {
        user: {
            id: string
            email: string
            displayName?: string | null
            photoUrl?: string | null
            role: string
        }
        tokens: {
            accessToken: string
            refreshToken: string
            expiresIn: number
        }
    }
}
