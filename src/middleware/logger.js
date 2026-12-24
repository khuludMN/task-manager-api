export default function logger(req, res, next) {
    const started = Date.now();

    res.on("finish", () => {
        console.log(
            `${req.id.slice(0, 8)} ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`
        );
    });

    next();
}