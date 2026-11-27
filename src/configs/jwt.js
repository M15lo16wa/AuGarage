function getJwtConfig() {
    const secret = process.env.JWT_SECRET;

    if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
        throw new Error('JWT_SECRET must contain at least 32 characters.');
    }

    return {
        secret,
        issuer: process.env.JWT_ISSUER || 'augarage-api',
        audience: process.env.JWT_AUDIENCE || 'augarage-mobile'
    };
}

module.exports = getJwtConfig;
