import multer from 'multer';

// Guardamos la imagen en memoria (buffer) para pasársela a Sharp directamente
const storage = multer.memoryStorage();

// Configuración con filtros y límites (RF2: Máximo 10MB)
export const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        // Validamos que sea una imagen
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('El archivo debe ser una imagen válida'));
        }
    }
});