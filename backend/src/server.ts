import e from "express";
import authRoutes from "./routes/authRouter.ts";
import subscriptionRoutes from "./routes/subscriptionRouter.ts";
import preferencesRoutes from "./routes/preferencesRouter.ts";
import statsRoutes from "./routes/statsRouter.ts";
import accountRoutes from "./routes/accountRouter.ts";
import notificationsRoutes from "./routes/notificationsRouter.ts";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandlerMiddleware } from "./middleware/errorHandlerMiddleware.ts";
//jobs
import "./jobs/dailyJobs.ts";

const PORT = process.env.PORT;
const FRONTEND_URL = process.env.FRONTEND_URL;

const app = e();
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(e.json());
app.use(e.urlencoded({ extended: true }));
app.use(cookieParser());

app.listen(PORT, () => {
  console.log(`Server is running.`);
});

app.use("/auth", authRoutes);
app.use("/subscriptions", subscriptionRoutes);
app.use("/preferences", preferencesRoutes);
app.use("/stats", statsRoutes);
app.use("/account", accountRoutes);
app.use("/notifications", notificationsRoutes);

//Global error handling
app.use((req, res) => {
  res.status(404).json({ error: "Not found." });
});
app.use(errorHandlerMiddleware);
