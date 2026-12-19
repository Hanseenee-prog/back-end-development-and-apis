import express from "express";
import { findByUsername } from "../utils/db.js";
import bcrypt from "bcryptjs";
import { signToken } from "../utils/jwt.js";

const router = express.Router();

router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;
    
        // If request is without a username or password, send a 400 status
        if (!username || !password) {
            return res.status(400).json({
                "error": "Username and password are required.",
            });
        }
    
        //  If username does not exist, send a 401 status
        const existingUser = findByUsername(username);

        console.log(existingUser);
    
        if (!existingUser) {
            return res.status(401).json({
                "error": "Invalid credentials",
            });
        }
        
        const verifyPassword = await bcrypt.compare(password, existingUser.passwordHash);

        // If the password is incorrect, send a 401 status
        if (!verifyPassword) {
            return res.status(401).json({
                "error": "Invalid credentials",
            });
        }

        const token = signToken({
            id: existingUser.id,
            name: existingUser.name,
            username: existingUser.username,
            role: existingUser.role,
            passwordHash: existingUser.passwordHash
        });

        return res.status(200).json({
            "token": token,
            "message": "Login Successful",
        });

    } catch (error) {
        console.log("Error during login ", error.message);
        return res.status(500).json({ "error": "Internal server error." });
    }
})

export default router;