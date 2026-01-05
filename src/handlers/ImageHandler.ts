import { Request, Response } from 'express';
import { ImageService } from '../services/ImageService';

export class ImageHandler {
    // Inyectamos el servicio (buena práctica según el PDF)
    constructor(private imageService: ImageService) {}

    // Handler para Resize
    resize = async (req: Request, res: Response): Promise<void> => {
        try {
            // 1. Validar que exista el archivo
            if (!req.file) {
                res.status(400).json({ error: 'No se ha subido ninguna imagen' });
                return;
            }

            // 2. Obtener parámetros y convertir a números
            const width = req.body.width ? parseInt(req.body.width as string) : 0;
            const height = req.body.height ? parseInt(req.body.height as string) : 0;

            if (!width || !height) {
                res.status(400).json({ error: 'Se requieren width y height' });
                return;
            }

            // 3. Llamar al servicio
            const processedImage = await this.imageService.resize(req.file.buffer, width, height);

            // 4. Devolver la imagen procesada
            res.set('Content-Type', 'image/png');
            res.send(processedImage);

        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al procesar la imagen' });
        }
    }

    async crop(req: any, res: any) {
        if (!req.file) return res.status(400).send('No image uploaded');
        
        // Recibir parámetros del body (vienen como texto, hay que pasarlos a número)
        const width = parseInt(req.body.width);
        const height = parseInt(req.body.height);
        const left = parseInt(req.body.left);
        const top = parseInt(req.body.top);

        if (!width || !height || isNaN(left) || isNaN(top)) {
             return res.status(400).send('Missing parameters: width, height, left, top');
        }

        try {
            const processedImage = await this.imageService.crop(req.file.buffer, width, height, left, top);
            res.set('Content-Type', 'image/png'); // O el tipo que corresponda
            res.send(processedImage);
        } catch (error) {
            res.status(500).send('Error processing image');
        }
    }

    async rotate(req: any, res: any) {
        if (!req.file) return res.status(400).send('No image uploaded');
        
        const angle = parseInt(req.body.angle);

        try {
            const processedImage = await this.imageService.rotate(req.file.buffer, angle);
            res.set('Content-Type', 'image/png');
            res.send(processedImage);
        } catch (error) {
            res.status(500).send('Error rotating image');
        }
    }

    async convert(req: any, res: any) {
        if (!req.file) return res.status(400).send('No image uploaded');
        
        const format = req.body.format; // 'png', 'jpg', 'webp'

        try {
            const processedImage = await this.imageService.convertFormat(req.file.buffer, format);
            // Aquí el content-type cambia dinámicamente
            res.set('Content-Type', `image/${format}`);
            res.send(processedImage);
        } catch (error) {
            res.status(500).send('Error converting format');
        }
    }

    async filter(req: any, res: Response) {
        if (!req.file) return res.status(400).send('No image uploaded');
        
        // tipo de filtro
        const type = req.body.type; 

        if (!type) {
            return res.status(400).send('Debes enviar un tipo de filtro (type): grayscale, blur o sharpen');
        }

        try {
            const processedImage = await this.imageService.applyFilter(req.file.buffer, type);
            res.set('Content-Type', 'image/png');
            res.send(processedImage);
        } catch (error) {
            res.status(500).send('Error aplicando filtro');
        }
    }
}