import { Request, Response } from 'express';
import { ImageService } from '../services/ImageService';

export class ImageHandler {
    constructor(private imageService: ImageService) {}

    // --- 1. RESIZE ---
    async resize(req: Request, res: Response) {
        if (!req.file) return this.sendError(res, 400, 'No se ha subido ninguna imagen', 'MISSING_FILE');
        
        const width = parseInt(req.body.width);
        const height = parseInt(req.body.height);
        const fit = req.body.fit; // Opcional

        if (isNaN(width) || isNaN(height)) {
            return this.sendError(res, 400, 'Se requieren width y height numéricos', 'INVALID_PARAMETERS');
        }

        try {
            const buffer = await this.imageService.resize(req.file.buffer, width, height, fit);
            this.sendSuccess(res, buffer, 'png', 'resized');
        } catch (error) {
            this.sendError(res, 500, 'Error procesando imagen', 'PROCESSING_ERROR');
        }
    }

    // --- 2. CROP (Recorte) ---
    async crop(req: Request, res: Response) {
        if (!req.file) return this.sendError(res, 400, 'No se ha subido ninguna imagen', 'MISSING_FILE');

        const { width, height, left, top } = req.body;

        // Validamos que todos los campos existan y sean números
        if (!width || !height || left === undefined || top === undefined) {
            return this.sendError(res, 400, 'Faltan parámetros: width, height, left, top', 'INVALID_PARAMETERS');
        }

        try {
            const buffer = await this.imageService.crop(req.file.buffer, +width, +height, +left, +top);
            this.sendSuccess(res, buffer, 'png', 'cropped');
        } catch (error) {
            this.sendError(res, 500, 'Error recortando imagen', 'PROCESSING_ERROR');
        }
    }

    // --- 3. ROTATE (Rotación) ---
    async rotate(req: Request, res: Response) {
        if (!req.file) return this.sendError(res, 400, 'No se ha subido ninguna imagen', 'MISSING_FILE');

        const angle = parseInt(req.body.angle);
        const validAngles = [90, 180, 270, -90, -180, -270];

        if (isNaN(angle)) {
            return this.sendError(res, 400, 'Se requiere ángulo numérico', 'INVALID_PARAMETERS');
        }
        
        // Validación estricta según RF2 (opcional, pero recomendada)
        if (!validAngles.includes(angle) && angle !== 0) {
             return this.sendError(res, 400, 'El ángulo debe ser 90, 180 o 270', 'INVALID_PARAMETERS');
        }

        try {
            const buffer = await this.imageService.rotate(req.file.buffer, angle);
            this.sendSuccess(res, buffer, 'png', 'rotated');
        } catch (error) {
            this.sendError(res, 500, 'Error rotando imagen', 'PROCESSING_ERROR');
        }
    }

    // --- 4. FORMAT (Conversión) ---
    async convert(req: Request, res: Response) {
        if (!req.file) return this.sendError(res, 400, 'No se ha subido ninguna imagen', 'MISSING_FILE');

        const format = req.body.format;
        const allowed = ['jpg', 'png', 'webp', 'avif', 'tiff'];

        if (!format || !allowed.includes(format)) {
            return this.sendError(res, 400, 'Formato inválido. Use: jpg, png, webp, avif, tiff', 'INVALID_PARAMETERS');
        }

        try {
            const buffer = await this.imageService.convert(req.file.buffer, format);
            // Aquí pasamos 'format' dinámicamente para que el Content-Type sea correcto
            this.sendSuccess(res, buffer, format, 'converted');
        } catch (error) {
            this.sendError(res, 500, 'Error convirtiendo imagen', 'PROCESSING_ERROR');
        }
    }

    // --- 5. FILTER (Filtros) ---
    async filter(req: Request, res: Response) {
        if (!req.file) return this.sendError(res, 400, 'No se ha subido ninguna imagen', 'MISSING_FILE');

        const type = req.body.type; // blur, sharpen, grayscale
        const validFilters = ['grayscale', 'blur', 'sharpen'];

        if (!type || !validFilters.includes(type)) {
            return this.sendError(res, 400, 'Filtro inválido. Use: grayscale, blur, sharpen', 'INVALID_PARAMETERS');
        }

        try {
            const buffer = await this.imageService.applyFilter(req.file.buffer, type);
            this.sendSuccess(res, buffer, 'png', `filter-${type}`);
        } catch (error) {
            this.sendError(res, 500, 'Error aplicando filtro', 'PROCESSING_ERROR');
        }
    }

    // =========================================================
    // MÉTODOS PRIVADOS (Helpers internos para no usar Utils)
    // =========================================================

    private sendSuccess(res: Response, buffer: Buffer, format: string, filename: string) {
        // Ajuste para jpg/jpeg
        const validFormat = format === 'jpg' ? 'jpeg' : format;
        
        res.set('Content-Type', `image/${validFormat}`);
        res.set('Content-Disposition', `attachment; filename="${filename}.${format}"`);
        res.status(200).send(buffer);
    }

    private sendError(res: Response, status: number, message: string, code: string) {
        res.status(status).json({
            error: message,
            code: code,
            timestamp: new Date().toISOString()
        });
    }
}