export function authorizeModification(req, res, next) {
    const { userId } = req.params;
    const { id, role } = req.user;

    //  If role is not child or parent, return a 403 status
    // Let a child only view their own list
    const isParent = role === "parent";
    const isOwnChildRecord = role === "child" && Number(userId) === Number(id);

    if (!isParent && !isOwnChildRecord) {
        return res.status(403).json({ error: "Access denied" });
    }

    return next();
}