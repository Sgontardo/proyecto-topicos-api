import dotenv from 'dotenv';
import express from 'express';
import authRoutes from './routes/auth.routes';
import imageRoutes from './routes/image.routes';
import { errorHandler } from './middleware/errorHandler';
import { connectDatabase } from './config/database';

dotenv.config();

const app = express();
const PORT = 3001;

app.use(express.json());

// Auth (JWT)
app.use('/auth', authRoutes);

// Tus rutas de imágenes
app.use('/images', imageRoutes);

// IMPORTANTE: El errorHandler debe ir DESPUÉS de las rutas
// para poder capturar cualquier error que ocurra en ellas.
app.use(errorHandler); 


async function startServer() {
    await connectDatabase();

    app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
}

startServer().catch((error) => {
    console.error('Error iniciando el servidor:', error);
    process.exit(1);
});