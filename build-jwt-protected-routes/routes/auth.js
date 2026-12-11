import express from "express";
import { findByEmail, readUsers, writeUsers } from '../utils/db.js';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { signToken } from "../utils/jwt.js";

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

export default router;