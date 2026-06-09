import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import logger from "./utils/logger.js";
import auth from "./routes/auth.route.js";
import appRoute from "./routes/app.route.js";

dotenv.config();
const app = express();

await connectDB();
// app.use(morgan("dev"));

app.use(cors());
app.use(express.json());

app.use("/api/auth/", auth);
app.use("/api/app/", appRoute);

app.use("", errorMiddleware);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`Server is running on port http://localhost:${PORT}`);
});
