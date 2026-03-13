import express from 'express';
import { PORT } from '../config/config.service.js';
import authRouter from './modules/auth/auth.controller.js';
import connectDB from './DB/connection.js';
import { globalErrorHandling } from './common/Responses/responses.js';
import userRouter from './modules/user/user.controller.js';
async function bootstrap(){
    const app = express();
    const port=PORT;
    await connectDB();
    app.use(express.json());
    app.use('/auth', authRouter);
    app.use('/user',userRouter);
    app.get('/', (req, res) => {
        res.send('Hello World!');
    });

    //global error handling middleware
    app.use(globalErrorHandling);
    app.listen(port, () => {
        console.log(`Server is running on port ::${port}`);
    });
}
export default bootstrap;