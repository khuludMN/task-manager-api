import {
    readFile,
    writeFile,
    rename,
    mkdir
} from "node:fs/promises";

import path from "node:path";

export const db = {
    nextProjectId: 1,
    nextTaskId: 1,
    projects: [],
    tasks: []
};

const file = process.env.DATA_FILE || "data/db.json";

export async function load() {
    try {
        const content = await readFile(file, "utf8");

        const saved = JSON.parse(content);

        db.nextProjectId = saved.nextProjectId ?? 1;
        db.nextTaskId = saved.nextTaskId ?? 1;
        db.projects = saved.projects ?? [];
        db.tasks = saved.tasks ?? [];
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }

        await save();
    }
}

export async function save() {
    await mkdir(path.dirname(file), {
        recursive: true
    });

    const temporaryFile = `${file}.tmp`;

    await writeFile(
        temporaryFile,
        JSON.stringify(db, null, 2)
    );

    await rename(temporaryFile, file);
}