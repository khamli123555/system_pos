const jwt = require('jsonwebtoken');

const generateTokens = (user) => {
    // Access token - short lived (15 min)
    const accessToken = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
    );

    // Refresh token - long lived (7 days)
    const refreshToken = jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET || (process.env.JWT_SECRET + '_refresh'),
        { expiresIn: '7d' }
    );

    return { accessToken, refreshToken };
};

const setRefreshTokenCookie = (res, refreshToken) => {
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
};

module.exports = {
    generateTokens,
    setRefreshTokenCookie
};
