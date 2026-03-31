import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import config from 'config';

const authEnabled = config.has('auth.enabled')
    && (config.get('auth.enabled') === true || config.get('auth.enabled') === 'true');

const expectedUsername = authEnabled ? config.get<string>('auth.username') : '';
const expectedPassword = authEnabled ? config.get<string>('auth.password') : '';

function safeCompare(a: string, b: string): boolean {
    const hashA = crypto.createHash('sha256').update(a).digest();
    const hashB = crypto.createHash('sha256').update(b).digest();
    return crypto.timingSafeEqual(hashA, hashB);
}

export function validateBasicAuth(authHeader: string | undefined): boolean {
    if (!authEnabled) return true;

    if (!authHeader || !authHeader.startsWith('Basic ')) return false;

    const encoded = authHeader.slice(6);
    const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
    const separatorIndex = decoded.indexOf(':');

    if (separatorIndex === -1) return false;

    const username = decoded.slice(0, separatorIndex);
    const password = decoded.slice(separatorIndex + 1);

    return safeCompare(username, expectedUsername as string)
        && safeCompare(password, expectedPassword as string);
}

export const basicAuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
    if (!authEnabled) {
        next();
        return;
    }

    if (validateBasicAuth(req.headers.authorization)) {
        next();
        return;
    }

    res.setHeader('WWW-Authenticate', 'Basic realm="ComfyUIMini"');
    res.status(401).send('Authentication required');
};
