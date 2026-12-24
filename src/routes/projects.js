import { Router } from "express";

import { db, save } from "../db.js";
import { HttpError } from "../errors.js";

import requireKey from "../middleware/requireKey.js";
import validate from "../middleware/validate.js";

import { checkProject } from "../validators/project.js";

import projectTasksRouter from "./projectTasks.js";

const router = Router();

// Load project once
router.param("projectId", (req, res, next, id) => {
    req.project = db.projects.find(
        project => project.id === Number(id)
    );

    if (!req.project) {
        throw new HttpError(404, "Project not found");
    }

    next();
});

// Nested task routes
router.use("/:projectId/tasks", projectTasksRouter);

// GET all projects
router.get("/", (req, res) => {
    res.json(db.projects);
});

// CREATE project
router.post("/", validate(checkProject), async (req, res) => {
    const name = req.body.name.trim();

    const exists = db.projects.some(
        project => project.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        throw new HttpError(
            409,
            "A project with this name already exists"
        );
    }

    const project = {
        id: db.nextProjectId++,
        name,
        createdAt: new Date().toISOString()
    };

    db.projects.push(project);

    await save();

    res.location(`/projects/${project.id}`);

    res.status(201).json(project);
});

// GET one project with task counts
router.get("/:projectId", (req, res) => {
    const taskCounts = {
        open: 0,
        in_progress: 0,
        done: 0
    };

    for (const task of db.tasks) {
        if (task.projectId === req.project.id) {
            taskCounts[task.status]++;
        }
    }

    res.json({
        ...req.project,
        taskCounts
    });
});

// UPDATE project
router.patch(
    "/:projectId",
    validate(body => checkProject(body, { partial: true })),
    async (req, res) => {
        const name = req.body.name.trim();

        const exists = db.projects.some(
            project =>
                project.id !== req.project.id &&
                project.name.toLowerCase() === name.toLowerCase()
        );

        if (exists) {
            throw new HttpError(
                409,
                "A project with this name already exists"
            );
        }

        req.project.name = name;

        await save();

        res.json(req.project);
    }
);

// DELETE project
router.delete("/:projectId", requireKey, async (req, res) => {
    const relatedTasks = db.tasks.filter(
        task => task.projectId === req.project.id
    );

    if (relatedTasks.length > 0 && req.query.force !== "true") {
        throw new HttpError(
            409,
            `Project still has ${relatedTasks.length} tasks. Add ?force=true to delete them too`
        );
    }

    db.projects = db.projects.filter(
        project => project.id !== req.project.id
    );

    if (req.query.force === "true") {
        db.tasks = db.tasks.filter(
            task => task.projectId !== req.project.id
        );
    }

    await save();

    res.status(204).end();
});

export default router;