import { Router } from 'express';
import { upload } from '../middleware/upload';
import { ImageHandler } from '../handlers/ImageHandler';
import { ImageService } from '../services/ImageService';
import { AuthDecorator } from '../decorators/AuthDecorator';
import { LoggingDecorator } from '../decorators/LoggingDecorator';
import { FileLogger } from '../logging/FileLogger';
import { MongoLogger } from '../logging/MongoLogger';
import { CompositeLogger } from '../logging/CompositeLogger';

const router = Router();
const service = new ImageService();
const logger = new CompositeLogger([new FileLogger(), new MongoLogger()]);
const handler = new LoggingDecorator(new AuthDecorator(new ImageHandler(service)), logger);

router.post('/resize', upload.single('image'), (req, res) => handler.resize(req, res));
router.post('/crop', upload.single('image'), (req, res) => handler.crop(req, res));
router.post('/rotate', upload.single('image'), (req, res) => handler.rotate(req, res)); 
router.post('/format', upload.single('image'), (req, res) => handler.convert(req, res));
router.post('/filter', upload.single('image'), (req, res) => handler.filter(req, res));

export default router;