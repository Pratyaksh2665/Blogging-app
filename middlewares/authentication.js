const { validateToken } = require("../services/authentication");

function checkForAuthenticationCookie(cookieName) {

    return (req, res, next) => {

        const tokenCookieValue = req.cookies[cookieName];

        // FIX: return next()
        if (!tokenCookieValue)
            return next();

        try {

            const userPayload = validateToken(tokenCookieValue);

            req.user = userPayload;

        }
        catch (error) {

            console.log(error.message);

        }

        next();

    }
}

module.exports = {
    checkForAuthenticationCookie,
}