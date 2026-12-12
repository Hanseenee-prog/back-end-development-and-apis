import express from "express";
import authenticate from "../middleware/authenticate.js";
import authorizeRole from "../middleware/authorize.js";
import { readUsers } from "../utils/db.js";

const router = express.Router();

router.get("/users", authenticate, authorizeRole("admin"), (req, res) => {
    // Return the list of users without the passwordHash
    // readUsers().map(({ passwordHash, ...user }) => user);
    const users = readUsers().map(user => ({ 
            id: user.id, 
            email: user.email,
            role: user.role
        })
    );

    return res.status(200).json({ users });
});

export default router;