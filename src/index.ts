import 'dotenv/config';
import express from 'express';
import imageRoutes from './routes/image.routes'; // 1. Importamos el archivo de rutas
import authRoutes from './routes/auth.routes';

const app = express();
// Cambiamos al puerto 3001 como acordamos antes para evitar a Grafana
const PORT = 3001; 

app.use(express.json());

// 2. Aquí está la clave: Le decimos que CUALQUIER cosa que empiece con /images
// la maneje el archivo imageRoutes
app.use('/images', imageRoutes); 

app.use('/auth', authRoutes);

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});