import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import { PublicUser, User } from '../models/User';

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
	private readonly usersByEmail = new Map<string, User>();
	private readonly saltRounds = 10;
	private readonly jwtSecret = process.env.JWT_SECRET ?? 'dev-secret-change-me';

	private normalizeEmail(email: string): string {
		return email.trim().toLowerCase();
	}

	async register(email: string, password: string): Promise<PublicUser> {
		const normalizedEmail = this.normalizeEmail(email);

		if (this.usersByEmail.has(normalizedEmail)) {
			throw new AuthServiceError('El email ya está registrado', 409);
		}

		const hashedPassword = await bcrypt.hash(password, this.saltRounds);

		const user: User = {
			id: randomUUID(),
			email: normalizedEmail,
			password: hashedPassword,
			createdAt: new Date(),
		};

		this.usersByEmail.set(normalizedEmail, user);

		const { password: _password, ...publicUser } = user;
		return publicUser;
	}

	async login(email: string, password: string): Promise<AuthenticatedUser> {
		const normalizedEmail = this.normalizeEmail(email);
		const user = this.usersByEmail.get(normalizedEmail);

		if (!user) {
			throw new AuthServiceError('Credenciales inválidas', 401);
		}

		const isValid = await bcrypt.compare(password, user.password);
		if (!isValid) {
			throw new AuthServiceError('Credenciales inválidas', 401);
		}

		const { password: _password, ...publicUser } = user;

		const token = jwt.sign(
			{ email: publicUser.email },
			this.jwtSecret,
			{ subject: publicUser.id, expiresIn: '1h' },
		);

		return { ...publicUser, token };
	}
}
