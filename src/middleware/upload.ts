import multer from 'multer';

const storage = multer.memoryStorage();

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/tiff'];

export const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB -> Esto detonará el error 'LIMIT_FILE_SIZE'
    },
    fileFilter: (req, file, cb) => {
        if (ALLOWED_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            // Pasamos un error personalizado. El errorHandler lo atrapará.
            cb(new Error('INVALID_FILE_TYPE'));
        }
    }
});