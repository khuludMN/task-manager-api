const statuses = ["open", "in_progress", "done"];

const priorities = ["low", "medium", "high"];

function isRealDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

export function checkTask(body, { partial = false } = {}) {
    const errors = [];

    const has = field => Object.hasOwn(body, field);

    // Title
    if (!partial || has("title")) {
        if (!has("title") && !partial) {
            errors.push({
                field: "title",
                message: "title is required"
            });
        } else if (
            typeof body.title !== "string" ||
            body.title.trim().length < 3 ||
            body.title.trim().length > 100
        ) {
            errors.push({
                field: "title",
                message: "title must be 3 to 100 characters"
            });
        }
    }

    // Priority
    if (has("priority") && !priorities.includes(body.priority)) {
        errors.push({
            field: "priority",
            message: "priority must be low, medium or high"
        });
    }

    // Due date
    if (
        has("dueDate") &&
        body.dueDate !== null &&
        !isRealDate(body.dueDate)
    ) {
        errors.push({
            field: "dueDate",
            message: "dueDate must be a real date like 2026-12-31"
        });
    }

    // Tags
    if (has("tags")) {
        const valid =
            Array.isArray(body.tags) &&
            body.tags.length <= 5 &&
            body.tags.every(
                tag =>
                    typeof tag === "string" &&
                    tag.trim().length >= 1 &&
                    tag.trim().length <= 20
            );

        if (!valid) {
            errors.push({
                field: "tags",
                message: "tags must be a list of up to 5 words, each 1 to 20 characters"
            });
        }
    }

    // Status is only allowed in PATCH
    if (has("status")) {
        if (!partial || !statuses.includes(body.status)) {
            errors.push({
                field: "status",
                message: "status must be changed using PATCH and be open, in_progress or done"
            });
        }
    }

    // Empty PATCH
    const allowedFields = [
        "title",
        "priority",
        "dueDate",
        "tags",
        "status"
    ];

    if (partial && !allowedFields.some(has)) {
        errors.push({
            field: "body",
            message: "send at least one field to change"
        });
    }

    return errors;
}