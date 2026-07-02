import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware';
import { submitJobController } from '../controllers/execution/submitJob.controller';
import { getJobController } from '../controllers/execution/getJob.controller';

const router: Router = Router();

router.post('/execute', authMiddleware, submitJobController);
router.get('/execute/:id', authMiddleware, getJobController);

export default router;