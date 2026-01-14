import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { defaultLogger } from '../logging/CompositeLogger';
import { LogEntry } from '../logging/ILogger';

type StatusErrorLike = {
    status?: unknown;
    message?: unknown;
};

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

function getUserIdentifier(req: Request): string | undefined {
    const user = req.user;
    if (!user) return undefined;
    return user.email || user.id;
}

async function auditMulterError(req: Request, message: string) {
    const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: 'error',
        user: getUserIdentifier(req),
        endpoint: req.originalUrl,
        params: safeParams(req),
        duration: 0,
        result: 'error',
        message,
    };

    try {
        await defaultLogger.log(entry);
    } catch (logError) {
        console.error('LOGGING ERROR:', logError);
    }
}

export const errorHandler = (err: unknown, req: Request, res: Response, next: NextFunction) => {
    
    const timestamp = new Date().toISOString();

    // 1. Error 413: Archivo muy pesado (Multer)
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
		void auditMulterError(req, 'FILE_TOO_LARGE');
        return res.status(413).json({
            error: 'El archivo excede el límite de 10MB',
            code: 'FILE_TOO_LARGE',
            timestamp
        });
    }

    // 2. Error 415: Tipo no soportado (Nuestro filtro)
    if (err instanceof Error && err.message === 'INVALID_FILE_TYPE') {
		void auditMulterError(req, 'UNSUPPORTED_MEDIA_TYPE');
        return res.status(415).json({
            error: 'Formato no soportado. Use JPG, PNG, WEBP, AVIF o TIFF',
            code: 'UNSUPPORTED_MEDIA_TYPE',
            timestamp
        });
    }

    // 3. Error 400: Errores lanzados manualmente desde el servicio/handler
    if (
		typeof err === 'object' &&
		err !== null &&
		typeof (err as StatusErrorLike).status === 'number' &&
		(err as StatusErrorLike).status === 400 &&
		typeof (err as StatusErrorLike).message === 'string'
	) {
        return res.status(400).json({
			error: (err as StatusErrorLike).message,
            code: 'BAD_REQUEST',
            timestamp
        });
    }

    // 4. Error 500: Error interno no controlado
    console.error('SERVER ERROR:', err);
    return res.status(500).json({
        error: 'Error interno del servidor',
        code: 'INTERNAL_SERVER_ERROR',
        timestamp
    });
};