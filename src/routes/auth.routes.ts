import { Router, Request, Response } from 'express';
import { AuthService, AuthServiceError } from '../services/AuthService';
import { LoginRequestBody, RegisterRequestBody } from '../types';

const router = Router();
const authService = new AuthService();

function isValidEmail(email: string): boolean {
	// Validación básica (suficiente para el proyecto)
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post('/register', async (req: Request<unknown, unknown, RegisterRequestBody>, res: Response) => {
	try {
		const { email, password } = req.body;

		if (typeof email !== 'string' || typeof password !== 'string') {
			res.status(400).json({ error: 'email y password son requeridos' });
			return;
		}

		if (!isValidEmail(email)) {
			res.status(400).json({ error: 'Formato de email inválido' });
			return;
		}

		if (password.length < 6) {
			res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
			return;
		}

		const user = await authService.register(email, password);
		res.status(201).json({ message: 'Usuario registrado', user });
	} catch (error) {
		if (error instanceof AuthServiceError) {
			res.status(error.statusCode).json({ error: error.message });
			return;
		}

		console.error(error);
		res.status(500).json({ error: 'Error interno del servidor' });
	}
});

router.post('/login', async (req: Request<unknown, unknown, LoginRequestBody>, res: Response) => {
	try {
		const { email, password } = req.body;

		if (typeof email !== 'string' || typeof password !== 'string') {
			res.status(400).json({ error: 'email y password son requeridos' });
			return;
		}

		const userWithToken = await authService.login(email, password);
		const { token, ...user } = userWithToken;
		res.status(200).json({ message: 'Login exitoso', user, token });
	} catch (error) {
		if (error instanceof AuthServiceError) {
			res.status(error.statusCode).json({ error: error.message });
			return;
		}

		console.error(error);
		res.status(500).json({ error: 'Error interno del servidor' });
	}
});

export default router;
