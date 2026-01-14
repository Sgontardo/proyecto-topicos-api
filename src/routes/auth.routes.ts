import { Router, Request, Response } from 'express';
import { AuthService, AuthServiceError } from '../services/AuthService';
import { LoginRequestBody, RegisterRequestBody } from '../types';

const router = Router();
const authService = new AuthService();

function sendError(res: Response, statusCode: number, message: string, code: string) {
	res.status(statusCode).json({
		error: message,
		code,
		timestamp: new Date().toISOString(),
	});
}

function codeFromStatus(statusCode: number, fallback = 'AUTH_ERROR'): string {
	if (statusCode === 400) return 'BAD_REQUEST';
	if (statusCode === 401) return 'UNAUTHORIZED';
	if (statusCode === 409) return 'CONFLICT';
	if (statusCode >= 500) return 'INTERNAL_SERVER_ERROR';
	return fallback;
}

function isValidEmail(email: string): boolean {
	// Validación básica (suficiente para el proyecto)
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post('/register', async (req: Request<unknown, unknown, RegisterRequestBody>, res: Response) => {
	try {
		const { email, password } = req.body;

		if (typeof email !== 'string' || typeof password !== 'string') {
			sendError(res, 400, 'email y password son requeridos', 'BAD_REQUEST');
			return;
		}

		if (!isValidEmail(email)) {
			sendError(res, 400, 'Formato de email inválido', 'BAD_REQUEST');
			return;
		}

		if (password.length < 6) {
			sendError(res, 400, 'La contraseña debe tener al menos 6 caracteres', 'BAD_REQUEST');
			return;
		}

		const user = await authService.register(email, password);
		res.status(201).json({ message: 'Usuario registrado', user });
	} catch (error) {
		if (error instanceof AuthServiceError) {
			sendError(res, error.statusCode, error.message, codeFromStatus(error.statusCode));
			return;
		}

		console.error(error);
		sendError(res, 500, 'Error interno del servidor', 'INTERNAL_SERVER_ERROR');
	}
});

router.post('/login', async (req: Request<unknown, unknown, LoginRequestBody>, res: Response) => {
	try {
		const { email, password } = req.body;

		if (typeof email !== 'string' || typeof password !== 'string') {
			sendError(res, 400, 'email y password son requeridos', 'BAD_REQUEST');
			return;
		}

		const userWithToken = await authService.login(email, password);
		const { token, ...user } = userWithToken;
		res.status(200).json({ message: 'Login exitoso', user, token });
	} catch (error) {
		if (error instanceof AuthServiceError) {
			sendError(res, error.statusCode, error.message, codeFromStatus(error.statusCode));
			return;
		}

		console.error(error);
		sendError(res, 500, 'Error interno del servidor', 'INTERNAL_SERVER_ERROR');
	}
});

export default router;
