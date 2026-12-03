const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                detail: "Not authenticated"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        const user = await User.findOne({
            user_id: Number(decoded.sub)
        });

        if (!user) {
            return res.status(401).json({
                detail: "Could not validate credentials"
            });
        }

        req.user = user;
        next();

    } catch (error) {
        return res.status(401).json({
            detail: "Could not validate credentials"
        });
    }
};

const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                detail: "Insufficient permissions"
            });
        }

        next();
    };
};

module.exports = { authenticate, requireRole };
