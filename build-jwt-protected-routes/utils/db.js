import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', 'data', 'users.json');

export function readUsers() {
    const text = fs.readFileSync(DB_PATH, 'utf8');
    const trimmedTxt = text.trim();

    // Return an empty array if there's no result
    const result = trimmedTxt ? JSON.parse(trimmedTxt) : [];
    return result;
};

export function writeUsers(users) {
    const json = JSON.stringify(users, null, 2);
    return fs.writeFileSync(DB_PATH, json);
};

export function findByEmail(email) {
    return readUsers().find((user) => user.email === email) || null;
};

export function findById(id) {
    return readUsers().find((user) => user.id === id) || null;
};