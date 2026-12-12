import jwt from "jsonwebtoken";

export function signToken(payload) {
    return jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
}

export function verifyToken(token) {
    try {
        jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        console.log('Token Error', error.message);
        return null
    }
}