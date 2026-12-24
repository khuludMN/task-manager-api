import { Router } from "express";

import { db } from "../db.js";
import { isOverdue } from "../lib/tasks.js";

const router = Router();

router.get("/", (req, res) => {
    const totalProjects = db.projects.length;
    const totalTasks = db.tasks.length;

    const byStatus = {
        open: 0,
        in_progress: 0,
        done: 0
    };

    const byPriority = {
        low: 0,
        medium: 0,
        high: 0
    };

    let overdue = 0;

    for (const task of db.tasks) {
        byStatus[task.status]++;
        byPriority[task.priority]++;

        if (isOverdue(task)) {
            overdue++;
        }
    }

    const completionRate = totalTasks === 0
        ? 0
        : Number((byStatus.done / totalTasks).toFixed(2));

    res.json({
        projects: totalProjects,
        tasks: totalTasks,
        byStatus,
        byPriority,
        overdue,
        completionRate
    });
});

export default router;