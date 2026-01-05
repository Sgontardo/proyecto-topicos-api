import sharp from 'sharp';

export class ImageService {
    // Método para redimensionar (RF2)
    async resize(buffer: Buffer, width: number, height: number): Promise<Buffer> {
        return await sharp(buffer)
            .resize({
                width: width,
                height: height,
                fit: 'cover' // Ajusta la imagen para cubrir las dimensiones sin deformar
            })
            .toBuffer();
    }

    async crop(buffer: Buffer, width: number, height: number, left: number, top: number): Promise<Buffer> {
        return await sharp(buffer)
            .extract({ left: left, top: top, width: width, height: height })
            .toBuffer();
    }

    async rotate(buffer: Buffer, angle: number): Promise<Buffer> {
        return await sharp(buffer)
            .rotate(angle) // Acepta angulos justos tipo 90, 180, 270...
            .toBuffer();
    }

    async convertFormat(buffer: Buffer, format: keyof sharp.FormatEnum): Promise<Buffer> {
        return await sharp(buffer)
            .toFormat(format)
            .toBuffer();
    }

    async applyFilter(buffer: Buffer, type: string): Promise<Buffer> {
        const image = sharp(buffer);

        if (type === 'grayscale') {
            return await image.grayscale().toBuffer();
        } 
        
        if (type === 'blur') {
            return await image.blur(5).toBuffer(); // 5 es el nivel de desenfoque
        }
        
        if (type === 'sharpen') {
            return await image.sharpen().toBuffer();
        }
        return await image.toBuffer();
    }
}