import { Router } from "express";

import { db, save } from "../db.js";
import { HttpError } from "../errors.js";

import requireKey from "../middleware/requireKey.js";
import validate from "../middleware/validate.js";

import { checkTask } from "../validators/task.js";
import { listTasks, withOverdue } from "../lib/tasks.js";

const router = Router();

// Load task once
router.param("taskId", (req, res, next, id) => {
    req.task = db.tasks.find(
        task => task.id === Number(id)
    );

    if (!req.task) {
        throw new HttpError(404, "Task not found");
    }

    next();
});

// GET all tasks
router.get("/", (req, res) => {
    res.json(listTasks(db.tasks, req.query));
});

// GET one task
router.get("/:taskId", (req, res) => {
    res.json(withOverdue(req.task));
});

// UPDATE task
router.patch(
    "/:taskId",
    validate(body => checkTask(body, { partial: true })),
    async (req, res) => {
        const task = req.task;
        const updates = req.body;

        // Check status workflow
        if (
            updates.status !== undefined &&
            updates.status !== task.status
        ) {
            const allowedTransitions = {
                open: ["in_progress"],
                in_progress: ["open", "done"],
                done: ["open"]
            };

            if (!allowedTransitions[task.status].includes(updates.status)) {
                throw new HttpError(
                    409,
                    `Cannot move task from ${task.status} to ${updates.status}`
                );
            }

            if (updates.status === "done") {
                task.completedAt = new Date().toISOString();
            } else if (task.status === "done") {
                task.completedAt = null;
            }
        }

        if (updates.title !== undefined) {
            task.title = updates.title.trim();
        }

        if (updates.priority !== undefined) {
            task.priority = updates.priority;
        }

        if (updates.dueDate !== undefined) {
            task.dueDate = updates.dueDate;
        }

        if (updates.tags !== undefined) {
            task.tags = [
                ...new Set(
                    updates.tags.map(
                        tag => tag.trim().toLowerCase()
                    )
                )
            ];
        }

        if (updates.status !== undefined) {
            task.status = updates.status;
        }

        task.updatedAt = new Date().toISOString();

        await save();

        res.json(withOverdue(task));
    }
);

// DELETE task
router.delete("/:taskId", requireKey, async (req, res) => {
    db.tasks = db.tasks.filter(
        task => task.id !== req.task.id
    );

    await save();

    res.status(204).end();
});

export default router;