const jwt = require("jsonwebtoken")
require("dotenv").config()

async function authArtist(req,res,next) {
    // Agar ham login krr chuke hai to uska token bhi hoga
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized"
        })
    }

    // Token hai agar to verify krege  ki sahi user hai ya nahi
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if (decoded.role!=="artist") {
            return res.status(403).json({
                message: "You are not allowed to perform this action"
            })
        }

        req.user = decoded;
        
        next()
        
    } catch (err) {
        console.log(err);
        return res.status(401).json({
            message: "Unauthorized"
        })
    }
}

async function authUser(req,res,next) {
    const token = req.cookies.token

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized"
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if (decoded.role!=="user") {
            return res.status(403).json({
                message: "You don't have access"
            })
        }

        req.user = decoded

        next()

    } catch (err) {
        console.log(err);
        return res.status(401).json({
            message: "Unauthrized"
        })
    }
}

module.exports = {authArtist, authUser}