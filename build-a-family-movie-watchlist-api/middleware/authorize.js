export function authorizeModification(req, res, next) {
    const { userId } = req.params;
    const { id, role } = req.user;

    //  If role is not child or parent, return a 403 status
    if (role !== "parent" && (role !== "child" && Number(userId) !== id)) {
        return res.status(403).json({ "error": "Access denied" });
    }

    next();
}