const jwt = require('jsonwebtoken');
const redisclient = require("./redis");
const User = require("../UserSchema");

const adminmiddlewear = async (req, res, next) => {
    try {
        const { token } = req.cookies || {};

        if (token) {
            const payload = jwt.verify(token, process.env.SECRET_KEY);
            if (payload?.emailId) {
                const isBlocked = await redisclient.exists(`token:${token}`);
                if (isBlocked) {
                    return res.status(401).send("Error: Invalid token");
                }
                const result = await User.findOne({ emailId: payload.emailId });
                if (result) {
                    // Everyone has admin access
                    req.result = result;
                    return next();
                }
            }
        }

        // Allow admin access even when no login cookie is present by falling back to a default user record
        const fallbackUser = (await User.findOne({ role: "admin" })) || (await User.findOne({}));
        if (!fallbackUser) {
            return res.status(403).send("Error: No user found for admin action");
        }
        req.result = fallbackUser;
        next();
    } catch (err) {
        res.status(401).send("Error: " + err.message);
    }
};

module.exports = adminmiddlewear;
