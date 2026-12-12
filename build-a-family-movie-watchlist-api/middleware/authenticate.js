export function authenticate(req, res, next) {
    const authHeader = req.headers.authentication;

    // Get the token from the header "Bearer <token>"
    const token = authHeader.split(" ")[1];
}