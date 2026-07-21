import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { PORT, FRONTEND_URL } from './config/env.js';
import connectToDatabase from './database/mongodb.js';
import errorHandler from './middlewares/error.middleware.js';
import authRouter from './routers/auth.routes.js';
import userRouter from './routers/user.routes.js';
import classroomRouter from './routers/classroom.routes.js';
//import arcjetMiddleware from './middlewares/arcjet.middleware.js';
import lessonRouter from './routers/template.routes.js';
import gamesRouter from './routers/games/games.routes.js';
import announcementRouter from './routers/announce.routes.js';
import imageRouter from './routers/image.routes.js';
import submissionRouter from './routers/submission.routes.js';
import rubricRouter from './routers/rubric.routes.js';
import progressRouter from './routers/progress.route.js';
import calendarRouter from './routers/calendar.routes.js';
import questionRouter from './routers/question.routes.js';
import AnalyticsRouter from './routers/analytics.route.js';
import statsRouter from './routers/stats.route.js';
import quizRouter from './routers/quiz.routes.js';
import quizSubmissionRouter from './routers/quiz.submission.route.js';
import gameSubmissionRouter from './routers/game.submission.route.js';
import { setupSwagger } from './config/swagger.js';
import prometheusMiddleware from './middlewares/prometheus.middleware.js';
import { register } from './config/prometheus.js';

const app = express();





//middlewares
//app.use(cors());

app.use(cors({
    origin: ["0.0.0.0", FRONTEND_URL, 'http://localhost:8081', "*"],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(prometheusMiddleware);
app.use(cookieParser());
//app.use(arcjetMiddleware)


//ROUTEs
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/classrooms', classroomRouter);
app.use('/api/v1/lessons', lessonRouter)
app.use('/api/v1/games', gamesRouter);
app.use('/api/v1/announcements', announcementRouter);
app.use('/api/v1/images', imageRouter);
app.use('/api/v1/submissions', submissionRouter);
app.use('/api/v1/rubrics', rubricRouter);
app.use('/api/v1/progress', progressRouter);
app.use('/api/v1/calendar', calendarRouter);
app.use('/api/v1/questions', questionRouter);
app.use('/api/v1/analytics', AnalyticsRouter);
app.use('/api/v1/stats', statsRouter);
app.use('/api/v1/quizzes', quizRouter);
app.use('/api/v1/quiz-submissions', quizSubmissionRouter);
app.use('/api/v1/game-submissions', gameSubmissionRouter);
app.get('/health', (req, res) => {
    res.status(200).json({ status: "UP" });
})

app.get('/ready', (req, res) => {
    res.status(200).json({ ready: true });
})

//MONITORING
app.get("/metrics", async (req, res) => {

    res.set("Content-Type", register.contentType);

    res.end(await register.metrics());

});

setupSwagger(app);
app.use(errorHandler)

app.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);

    await connectToDatabase();
});

export default app;