import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PublicUser, UserModel, toPublicUser } from '../models/User';

export type AuthenticatedUser = PublicUser & { token: string };

export class AuthServiceError extends Error {
	constructor(
		message: string,
		public readonly statusCode: number,
	) {
		super(message);
		this.name = 'AuthServiceError';
	}
}

export class AuthService {
	private readonly saltRounds = 10;
	private readonly jwtSecret = process.env.JWT_SECRET ?? 'dev-secret-change-me';

	private isDuplicateKeyError(error: unknown): error is { code: number } {
		if (typeof error !== 'object' || error === null) return false;
		if (!('code' in error)) return false;
		const codeValue = (error as Record<string, unknown>).code;
		return typeof codeValue === 'number';
	}

	private normalizeEmail(email: string): string {
		return email.trim().toLowerCase();
	}

	async register(email: string, password: string): Promise<PublicUser> {
		const normalizedEmail = this.normalizeEmail(email);

		const hashedPassword = await bcrypt.hash(password, this.saltRounds);
		const createdAt = new Date();

		try {
			const document = await UserModel.create({
				email: normalizedEmail,
				password: hashedPassword,
				createdAt,
			});
			return toPublicUser(document);
		} catch (error) {
			// Duplicate key (unique email)
			if (this.isDuplicateKeyError(error) && error.code === 11000) {
				throw new AuthServiceError('El email ya está registrado', 409);
			}
			throw error;
		}
	}

	async login(email: string, password: string): Promise<AuthenticatedUser> {
		const normalizedEmail = this.normalizeEmail(email);
		const document = await UserModel.findOne({ email: normalizedEmail }).exec();

		if (!document) {
			throw new AuthServiceError('Credenciales inválidas', 401);
		}

		const isValid = await bcrypt.compare(password, document.password);
		if (!isValid) {
			throw new AuthServiceError('Credenciales inválidas', 401);
		}
		const publicUser = toPublicUser(document);

		const token = jwt.sign(
			{ email: publicUser.email },
			this.jwtSecret,
			{ subject: publicUser.id, expiresIn: '1h' },
		);

		return { ...publicUser, token };
	}
}
