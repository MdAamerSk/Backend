export default function sendResponse(res, statusCode, message, data) {
    res.status(statusCode).json({
        message,
        data
    });
}
//# sourceMappingURL=response.utils.js.map