import express from "express";
import { findByEmail, readUsers, writeUsers } from '../utils/db.js';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { signToken } from "../utils/jwt.js";
import authenticate from "../middleware/authenticate.js";
import { blacklistToken } from "../utils/token-blacklist.js";

const router = express.Router();

router.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body;
        const existingEmail = findByEmail(email);

        // If the email and password is not provided, return this
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // If the email exists, return a good message
        if (existingEmail) {
            return res.status(409).json({
                message: "Email already in use"
            });
        }

        // Hash the password
        const passwordHash = await bcrypt.hash(password, 10);
        const existingUsers = readUsers();

        // Create a new user object with the email and new hash
        const newUser = {
            id: randomUUID(),
            email,
            passwordHash,
            role: "user" 
        }

        existingUsers.push(newUser)
        writeUsers(existingUsers);

        // Once the user is saved, issue a token so that they are logged in immediately
        const token = signToken(newUser);

        if (token) {
            return res.status(201).json({
                token,
                'message': "User created successfully"
            });
        }

    } catch (error) {
        console.log('Error during registration', error);
        return res.status(500).json({
            message: 'Internal server error'
        });
    }
})

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Use the same generic "Invalid credentials" message whether the email or the password is wrong, 
        // so an attacker cannot tell which emails are registered.
        if (!email || !password) {
            return res.status(400).json({
                "message": "Invalid credentials",
            })
        }

        // Get user by email
        const user = findByEmail(email);

        // If user exists, check if password is valid
        const match = user ? await bcrypt.compare(password, user.passwordHash) : false;

        if (!user || !match) {
            return res.status(401).json({
                "message": "Invalid credentials",
            })
        }

        // Sign a token for the logged in user
        const token = signToken(user);

        return res.status(200).json({
            token,
            "message": "User logged in successfully"
        })

    } catch (error) {
        console.log('Error during login', error);
        return res.status(500).json({
            message: 'Internal server error'
        });
    }
})

router.get('/profile', authenticate, (req, res) => {
    res.json({
        "user": req.user,
    });
});

router.post("/logout", authenticate, (req, res) => {
    const authHeader = req.headers.authorization;

    // Get token from "Bearer <token>"
    const token = authHeader.split(" ")[1];

    // Blacklist token once user logs out
    blacklistToken(token);

    res.status(200).json({
        "message": "Logged out successfully",
    });
});

export default router;