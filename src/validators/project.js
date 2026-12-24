export function checkProject(body, { partial = false } = {}) {
    const errors = [];

    if (!partial || Object.hasOwn(body, "name")) {
        if (
            typeof body.name !== "string" ||
            body.name.trim().length < 2 ||
            body.name.trim().length > 50
        ) {
            errors.push({
                field: "name",
                message: "name must be 2 to 50 characters"
            });
        }
    }

    if (partial && !Object.hasOwn(body, "name")) {
        errors.push({
            field: "body",
            message: "send a name to change"
        });
    }

    return errors;
}