import { verifyToken } from '../utils/jwt.js';
import { isBlacklisted } from '../utils/token-blacklist.js';

export default function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            "message": "No token provided"
        });
    }

    // Get token from "Bearer <token>"
    const token = authHeader.split(" ")[1];

    const blacklistToken = isBlacklisted(token);

    // Check if token is blacklisted before moving forward
    if (blacklistToken) {
        return res.status(401).json({
            "message": "Token has been invalidated. Log in again."
        });
    }

    const decoded = verifyToken(token);

    // If it's a falsy result, send error message
    if (!decoded) {
        return res.status(401).json({
            "message": "Invalid or expired token",
        });
    }

    // Attach the decoded user object to the request user
    req.user = decoded;
    next();
}