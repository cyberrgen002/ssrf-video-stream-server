const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const videoPath = path.join(process.cwd(), "public", "video.mp4");

const REDIRECT_URL = "https://tpm0lda3686oexome7fzjs4aw12sqke9.oastify.com/video";

// token global
global.currentToken = global.currentToken || null;

module.exports = async (req, res) => {

    let token = req.query.token;

    // Jika belum ada token aktif
    if (!global.currentToken) {

        const newToken = crypto.randomBytes(16).toString("hex");

        global.currentToken = newToken;

        console.log("New token:", newToken);

        // redirect user pertama dengan token
        return res.redirect(`/video?token=${newToken}`);
    }

    // Jika token tidak cocok
    if (token !== global.currentToken) {
        return res.redirect(302, REDIRECT_URL);
    }

    // Stream video
    const stat = fs.statSync(videoPath);

    res.writeHead(200, {
        "Content-Type": "video/mp4",
        "Content-Length": stat.size
    });

    const stream = fs.createReadStream(videoPath);

    stream.pipe(res);

    const clearToken = () => {
        global.currentToken = null;
        console.log("Token cleared");
    };

    req.on("close", () => {
        stream.destroy();
        clearToken();
    });

    stream.on("close", clearToken);
    stream.on("error", clearToken);
};
