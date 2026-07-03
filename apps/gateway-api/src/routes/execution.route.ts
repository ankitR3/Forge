import { Router } from 'express';
import authMiddleware from '../middleware/auth.middleware';
import { submitJobController } from '../controllers/execution/submitJob.controller';
import { getJobController } from '../controllers/execution/getJob.controller';

const router: Router = Router();

router.post('/', authMiddleware, submitJobController);
router.get('/:id', authMiddleware, getJobController);

export default router;