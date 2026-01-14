import { Request, Response } from 'express';
import { ILogger, LogEntry, LogLevel, LogResult } from '../logging/ILogger';

type ImageHandlerLike = {
	resize: (req: Request, res: Response) => unknown;
	crop: (req: Request, res: Response) => unknown;
	rotate: (req: Request, res: Response) => unknown;
	convert: (req: Request, res: Response) => unknown;
	filter: (req: Request, res: Response) => unknown;
};

function getUserIdentifier(req: Request): string | undefined {
	const user = req.user;
	if (!user) return undefined;
	return user.email || user.id;
}

function safeParams(req: Request): Record<string, unknown> {
	const fileInfo = req.file
		? {
			originalname: req.file.originalname,
			mimetype: req.file.mimetype,
			size: req.file.size,
		}
		: undefined;

	return {
		body: req.body,
		query: req.query,
		file: fileInfo,
	};
}

export class LoggingDecorator implements ImageHandlerLike {
	constructor(
		private readonly inner: ImageHandlerLike,
		private readonly logger: ILogger,
	) {}

	private withLogging(fn: (req: Request, res: Response) => unknown) {
		return async (req: Request, res: Response) => {
			const start = Date.now();
			let thrownError: unknown;

			try {
				await Promise.resolve(fn(req, res));
			} catch (error) {
				thrownError = error;
				throw error;
			} finally {
				const duration = Date.now() - start;
				const statusCode = res.statusCode;
				const result: LogResult = statusCode >= 400 ? 'error' : 'success';
				const level: LogLevel = result === 'success' ? 'info' : 'error';

				const entry: LogEntry = {
					timestamp: new Date().toISOString(),
					level,
					user: getUserIdentifier(req),
					endpoint: req.originalUrl,
					params: safeParams(req),
					duration,
					result,
					message: thrownError instanceof Error ? thrownError.message : undefined,
				};

				try {
					await this.logger.log(entry);
				} catch (logError) {
					// No rompemos la request por fallo de logging.
					console.error('LOGGING ERROR:', logError);
				}
			}
		};
	}

	resize = this.withLogging((req, res) => this.inner.resize(req, res));
	crop = this.withLogging((req, res) => this.inner.crop(req, res));
	rotate = this.withLogging((req, res) => this.inner.rotate(req, res));
	convert = this.withLogging((req, res) => this.inner.convert(req, res));
	filter = this.withLogging((req, res) => this.inner.filter(req, res));
}
