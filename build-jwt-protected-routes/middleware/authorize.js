export default function authorizeRole(role) {
    return (req, res, next) => {
        // If the user is not authenticated and his role is not right, restrict him
        if (!req.user || req.user.role !== role) {
            return res.status(403).json({
                "message": "Access denied",
            });
        }
        
        next();
    };
}