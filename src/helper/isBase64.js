export function isBase64(str) {
    if (typeof str !== 'string' || str === '') return false;
    return /^data:.*;base64,/.test(str);
}