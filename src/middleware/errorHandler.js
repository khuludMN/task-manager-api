export default function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            error: "Invalid JSON in request body"
        });
    }

    if (err.status) {
        const response = {
            error: err.message
        };

        if (err.details) {
            response.details = err.details;
        }

        return res.status(err.status).json(response);
    }

    console.error(`[${req.id}]`, err);

    return res.status(500).json({
        error: "Internal server error",
        requestId: req.id
    });
}