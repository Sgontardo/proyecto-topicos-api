import { Request, Response, NextFunction } from 'express';
import multer from 'multer';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    
    const timestamp = new Date().toISOString();

    // 1. Error 413: Archivo muy pesado (Multer)
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
            error: 'El archivo excede el límite de 10MB',
            code: 'FILE_TOO_LARGE',
            timestamp
        });
    }

    // 2. Error 415: Tipo no soportado (Nuestro filtro)
    if (err.message === 'INVALID_FILE_TYPE') {
        return res.status(415).json({
            error: 'Formato no soportado. Use JPG, PNG, WEBP, AVIF o TIFF',
            code: 'UNSUPPORTED_MEDIA_TYPE',
            timestamp
        });
    }

    // 3. Error 400: Errores lanzados manualmente desde el servicio/handler
    if (err.status === 400) {
        return res.status(400).json({
            error: err.message,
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