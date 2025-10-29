// Server libraries
import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import cookieParser from "cookie-parser";
import cors from "cors";

import rootRouter from "./routes/root.js";
import authRoutes from "./routes/authRoutes.js"
import userRoutes from "./routes/userRoute.js";
import notesRoutes from "./routes/notesRoute.js";

import { logger, logEvents } from "./middleware/loggers.js";
import errorHandler from "./middleware/errorHandler.js";

import corsOptions from "./config/corsOptions.js";

import connectionDB from "./config/db.js";

// temp
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Dotenv
dotenv.config();

//DB connection
connectionDB();

// Middlewares
app.use(logger);
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.use("/", express.static(path.join(__dirname, "public")));

// Routes management
app.use("/", rootRouter);
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/notes", notesRoutes);
app.all(/.*/, (req, res) => {
  res.status(404);
  if (req.accepts("html")) {
    res.sendFile(path.join(__dirname, "views", "404.html"));
  } else if (req.accepts("json")) {
    res.json({ message: "404 not found" });
  } else {
    res.type("txt").send("404 not found");
  }
});

app.use(errorHandler);

// Testing DB connection
mongoose.connection.once("open", () => {
  app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
  });
});

mongoose.connection.on("error", (err) => {
  console.error(err);
  logEvents(
    `${err.no}:${err.code}\t${err.syscall}\t${err.hostname}`,
    "mongoErrLog.log"
  );
});
