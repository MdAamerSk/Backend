import express from "express";
import morgan from "morgan";
const app = express();
app.use(morgan("dev"));
app.get("/", (req, res) => {
    res.status(200).json({
        message: "hello, world!"
    });
});
app.get("/api/health", (req, res) => {
    res.status(200).json({
        messsage: "ok"
    });
});
export default app;
//# sourceMappingURL=app.js.map