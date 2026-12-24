import { HttpError } from "../errors.js";

const priorities = {
    low: 1,
    medium: 2,
    high: 3
};

export function isOverdue(task) {
    const today = new Date().toISOString().slice(0, 10);

    return (
        task.dueDate !== null &&
        task.dueDate < today &&
        task.status !== "done"
    );
}

export function withOverdue(task) {
    return {
        ...task,
        overdue: isOverdue(task)
    };
}

export function listTasks(tasks, query) {
    const errors = [];

    const allowedStatuses = ["open", "in_progress", "done"];
    const allowedPriorities = ["low", "medium", "high"];
    const allowedSort = ["createdAt", "dueDate", "priority"];

    if (query.status && !allowedStatuses.includes(query.status)) {
        errors.push({
            field: "status",
            message: "status must be open, in_progress or done"
        });
    }

    if (query.priority && !allowedPriorities.includes(query.priority)) {
        errors.push({
            field: "priority",
            message: "priority must be low, medium or high"
        });
    }

    if (query.overdue && query.overdue !== "true") {
        errors.push({
            field: "overdue",
            message: "overdue must be true"
        });
    }

    if (query.sort) {
        const field = query.sort.startsWith("-")
            ? query.sort.slice(1)
            : query.sort;

        if (!allowedSort.includes(field)) {
            errors.push({
                field: "sort",
                message: "sort must be createdAt, dueDate or priority"
            });
        }
    }

    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? 10 : Number(query.limit);

    if (!Number.isInteger(page) || page < 1) {
        errors.push({
            field: "page",
            message: "page must be a whole number of 1 or more"
        });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
        errors.push({
            field: "limit",
            message: "limit must be a whole number from 1 to 50"
        });
    }

    if (errors.length > 0) {
        throw new HttpError(400, "Validation failed", errors);
    }

    let result = [...tasks];

    // Filter by status
    if (query.status) {
        result = result.filter(
            task => task.status === query.status
        );
    }

    // Filter by priority
    if (query.priority) {
        result = result.filter(
            task => task.priority === query.priority
        );
    }

    // Filter by project
    if (query.projectId) {
        result = result.filter(
            task => task.projectId === Number(query.projectId)
        );
    }

    // Filter by tag
    if (query.tag) {
        const tag = query.tag.trim().toLowerCase();

        result = result.filter(
            task => task.tags.includes(tag)
        );
    }

    // Filter overdue
    if (query.overdue === "true") {
        result = result.filter(isOverdue);
    }

    // Search title
    if (query.q) {
        const search = query.q.toLowerCase();

        result = result.filter(
            task => task.title.toLowerCase().includes(search)
        );
    }

    // Sorting
    if (query.sort) {
        const descending = query.sort.startsWith("-");
        const field = descending
            ? query.sort.slice(1)
            : query.sort;

        result.sort((a, b) => {
            // No due date always goes last
            if (field === "dueDate") {
                if (!a.dueDate && b.dueDate) return 1;
                if (a.dueDate && !b.dueDate) return -1;
            }

            let comparison = 0;

            if (field === "priority") {
                comparison = priorities[a.priority] - priorities[b.priority];
            } else {
                comparison = String(a[field] ?? "").localeCompare(
                    String(b[field] ?? "")
                );
            }

            if (comparison === 0) {
                return a.id - b.id;
            }

            return descending ? -comparison : comparison;
        });
    }

    const total = result.length;

    const totalPages = Math.ceil(total / limit);

    const start = (page - 1) * limit;

    const data = result
        .slice(start, start + limit)
        .map(withOverdue);

    return {
        data,
        meta: {
            page,
            limit,
            total,
            totalPages
        }
    };
}