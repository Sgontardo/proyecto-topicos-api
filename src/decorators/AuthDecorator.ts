import jwt, { JwtPayload } from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

type ImageHandlerLike = {
	resize: (req: Request, res: Response) => unknown;
	crop: (req: Request, res: Response) => unknown;
	rotate: (req: Request, res: Response) => unknown;
	convert: (req: Request, res: Response) => unknown;
	filter: (req: Request, res: Response) => unknown;
};

function sendAuthError(res: Response, message: string) {
	res.status(401).json({
		error: message,
		code: 'UNAUTHORIZED',
		timestamp: new Date().toISOString(),
	});
}

function getBearerToken(req: Request): string | null {
	const header = req.header('authorization') ?? req.header('Authorization');
	if (!header) return null;

	const [scheme, token] = header.split(' ');
	if (scheme !== 'Bearer' || !token) return null;
	return token;
}

export function authenticateJWT(req: Request, res: Response, next: NextFunction) {
	try {
		const jwtSecret = process.env.JWT_SECRET ?? 'dev-secret-change-me';
		const token = getBearerToken(req);
		if (!token) {
			sendAuthError(res, 'Token JWT ausente o inválido');
			return;
		}

		const decoded = jwt.verify(token, jwtSecret);
		const payload: JwtPayload = typeof decoded === 'string' ? {} : decoded;
		const userId = payload.sub;
		const email = typeof payload.email === 'string' ? payload.email : undefined;

		if (typeof userId !== 'string' || typeof email !== 'string') {
			sendAuthError(res, 'Token JWT ausente o inválido');
			return;
		}

		req.user = { id: userId, email };
		next();
	} catch {
		sendAuthError(res, 'Token JWT ausente o inválido');
	}
}

export class AuthDecorator implements ImageHandlerLike {
	private readonly jwtSecret = process.env.JWT_SECRET ?? 'dev-secret-change-me';

	constructor(private readonly inner: ImageHandlerLike) {}

	private withAuth(fn: (req: Request, res: Response) => unknown) {
		return (req: Request, res: Response) => {
			try {
				const token = getBearerToken(req);
				if (!token) {
					sendAuthError(res, 'Token JWT ausente o inválido');
					return;
				}

				const decoded = jwt.verify(token, this.jwtSecret);
				const payload: JwtPayload = typeof decoded === 'string' ? {} : decoded;
				const userId = payload.sub;
				const email = typeof payload.email === 'string' ? payload.email : undefined;

				if (typeof userId !== 'string' || typeof email !== 'string') {
					sendAuthError(res, 'Token JWT ausente o inválido');
					return;
				}

				req.user = { id: userId, email };
				return fn(req, res);
			} catch {
				sendAuthError(res, 'Token JWT ausente o inválido');
				return;
			}
		};
	}

	resize = this.withAuth((req, res) => this.inner.resize(req, res));
	crop = this.withAuth((req, res) => this.inner.crop(req, res));
	rotate = this.withAuth((req, res) => this.inner.rotate(req, res));
	convert = this.withAuth((req, res) => this.inner.convert(req, res));
	filter = this.withAuth((req, res) => this.inner.filter(req, res));
}
