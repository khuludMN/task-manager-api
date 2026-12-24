import express from "express";

import requestId from "./middleware/requestId.js";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";

import projectsRouter from "./routes/projects.js";
import tasksRouter from "./routes/tasks.js";
import statsRouter from "./routes/stats.js";

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        uptime: Math.round(process.uptime())
    });
});

// Test server error
app.get("/boom", (req, res) => {
    throw new Error("Test server error");
});

// Main routes
app.use("/projects", projectsRouter);
app.use("/tasks", tasksRouter);
app.use("/stats", statsRouter);

// Not found
app.use((req, res) => {
    res.status(404).json({
        error: "Not found"
    });
});

// Error handler must be last
app.use(errorHandler);

export default app;