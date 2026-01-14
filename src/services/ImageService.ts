import sharp from 'sharp';

export class ImageService {
    
    // 1. Resize
    async resize(buffer: Buffer, width: number, height: number, fit?: string): Promise<Buffer> {
        return await sharp(buffer)
            .resize({
                width,
                height,
                fit: fit as keyof sharp.FitEnum || 'cover'
            })
            .png()
            .toBuffer();
    }

    // 2. Crop
    async crop(buffer: Buffer, width: number, height: number, left: number, top: number): Promise<Buffer> {
        return await sharp(buffer)
            .extract({ width, height, left, top })
            .png()
            .toBuffer();
    }

    // 3. Rotate
    async rotate(buffer: Buffer, angle: number): Promise<Buffer> {
        return await sharp(buffer)
            .rotate(angle)
            .png()
            .toBuffer();
    }

    // 4. Convert (AQUÍ ESTABA EL ERROR)
    // El error pasaba porque faltaba el 'return' o el tipo de retorno Promise<Buffer>
    async convert(buffer: Buffer, format: string): Promise<Buffer> {
        return await sharp(buffer)
            .toFormat(format as keyof sharp.FormatEnum) // Forzamos el tipo para evitar errores de TS
            .toBuffer();
    }

    // 5. Filter
    async applyFilter(buffer: Buffer, type: string): Promise<Buffer> {
        const image = sharp(buffer);

        if (type === 'grayscale') {
            return await image.grayscale().png().toBuffer();
        }
        if (type === 'blur') {
            return await image.blur(5).png().toBuffer();
        }
        if (type === 'sharpen') {
            return await image.sharpen().png().toBuffer();
        }

        return await image.png().toBuffer();
    }
}