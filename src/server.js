import app from "./app.js";
import { load } from "./db.js";

const PORT = process.env.PORT || 3000;

async function startServer() {
    await load();

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

startServer().catch(error => {
    console.error("Failed to start server:", error);
    process.exit(1);
});