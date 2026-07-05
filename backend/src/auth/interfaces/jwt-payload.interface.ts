export interface JwtPayload {
    sub: string;
    email: string;
    role: string;
    sessionId: string;
    iat: number;
    exp: number;
}