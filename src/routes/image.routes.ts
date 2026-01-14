import { Router } from 'express';
import { upload } from '../middleware/upload';
import { ImageHandler } from '../handlers/ImageHandler';
import { ImageService } from '../services/ImageService';
import { AuthDecorator, authenticateJWT } from '../decorators/AuthDecorator';
import { LoggingDecorator } from '../decorators/LoggingDecorator';
import { defaultLogger } from '../logging/CompositeLogger';

const router = Router();
const service = new ImageService();
const handler = new LoggingDecorator(new AuthDecorator(new ImageHandler(service)), defaultLogger);

router.post('/resize', authenticateJWT, upload.single('image'), (req, res) => handler.resize(req, res));
router.post('/crop', authenticateJWT, upload.single('image'), (req, res) => handler.crop(req, res));
router.post('/rotate', authenticateJWT, upload.single('image'), (req, res) => handler.rotate(req, res)); 
router.post('/format', authenticateJWT, upload.single('image'), (req, res) => handler.convert(req, res));
router.post('/filter', authenticateJWT, upload.single('image'), (req, res) => handler.filter(req, res));

export default router;