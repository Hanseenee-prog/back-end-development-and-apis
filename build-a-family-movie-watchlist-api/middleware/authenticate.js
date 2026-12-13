import { isBlacklisted } from "../utils/token-blacklist.js";
import { verifyToken } from "../utils/jwt.js";

export function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            "error": "No token provided.",
        });
    }

    // Get the token from the header "Bearer <token>"
    const token = authHeader.split(" ")[1];

    const blacklistToken = isBlacklisted(token);

    // Check if token is expired or not
    if (blacklistToken) {
        return res.status(401).json({
            "error": "Token has been invalidated. Log in again.",
        });
    }

    // jwt.verify(token) returns the decoded payload if the token is valid.
    const decoded_payload = verifyToken(token);

    if (!decoded_payload) {
        return res.status(401).json({
            "error": "Invalid or expired token.",
        });
    }

    req.user = decoded_payload;
    return next();
}