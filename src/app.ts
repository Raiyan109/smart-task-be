import express, { Request, Response } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import router from './routes';
import globalErrorhandler from './middlewares/globalErrorhandler';
import notFound from './middlewares/notFoundRoute';
const app = express()

//parsers
app.use(express.json());
app.use(cookieParser());

const corsOptions = {
  origin: [
    "http://192.168.0.169:3000",
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:3001",
    "http://192.168.0.137:5173",
    "http://192.168.0.136:3000"

  ], // Allow only this origin
  credentials: true, // Allow credentials
};

app.use(cors(corsOptions));

//file retrieve
app.use(express.static('uploads'));

// ✅ Also parse URL-encoded form data, in case SSLCommerz sends as form
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', router);

app.get('/', (req: Request, res: Response) => {
  res.send('Chair Source Backend')
})

app.use(globalErrorhandler)

//not found route
// app.use(notFound)

export default app;