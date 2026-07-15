import express from 'express';
import additionRouter from './addition.routes.js';
import multiplicationRouter from './multiplication.routes.js';

const gamesRouter = express.Router();



gamesRouter.use(additionRouter);

gamesRouter.use(multiplicationRouter); 





export default gamesRouter;