import express from 'express'
import { authorize, authorizeAdmin } from '../../middlewares/auth.middleware.js';
import { getAllScores, addScore, getScoreById, getScoresByClassroom } from '../../controllers/games/multiplication.controller.js';

const multiplicationRouter = express.Router();


multiplicationRouter.get('/multiplication', authorizeAdmin, getAllScores);


multiplicationRouter.get('/multiplication/classroom/:classroomId', authorizeAdmin, getScoresByClassroom);

multiplicationRouter.post('/multiplication', authorize, addScore);


multiplicationRouter.get('/multiplication/:id', authorize, getScoreById);

export default multiplicationRouter;