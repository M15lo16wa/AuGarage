function isValidId(value) {
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
        return false;
    }

    return BigInt(value) <= 9223372036854775807n;
}

function isNonEmptyString(value, maxLength) {
    return typeof value === 'string'
        && value.trim().length > 0
        && value.trim().length <= maxLength;
}

module.exports = {
    isValidId,
    isNonEmptyString
};
