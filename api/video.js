const fs = require("fs");
const path = require("path");

let activeClient = false;

// URL redirect jika ada request kedua
const REDIRECT_URL = "https://example.com/video";

module.exports = async (req, res) => {

    // Hanya GET
    if (req.method !== "GET") {
        return res.status(405).send("Method Not Allowed");
    }

    // Jika sudah ada client aktif
    if (activeClient) {
        console.log("Second client redirected");

        res.writeHead(302, {
            Location: REDIRECT_URL
        });

        return res.end();
    }

    const videoPath = path.join(process.cwd(), "public", "video.mp4");

    if (!fs.existsSync(videoPath)) {
        return res.status(404).send("Video not found");
    }

    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;

    const range = req.headers.range;

    if (!range) {
        return res.status(400).send("Requires Range header");
    }

    activeClient = true;

    const parts = range.replace(/bytes=/, "").split("-");

    const start = parseInt(parts[0], 10);

    const end = parts[1]
        ? parseInt(parts[1], 10)
        : fileSize - 1;

    const chunkSize = (end - start) + 1;

    const headers = {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": chunkSize,
        "Content-Type": "video/mp4"
    };

    res.writeHead(206, headers);

    const stream = fs.createReadStream(videoPath, {
        start,
        end
    });

    stream.pipe(res);

    console.log("Streaming first client");

    stream.on("close", () => {
        activeClient = false;
        console.log("Stream closed");
    });

    stream.on("error", (err) => {
        activeClient = false;
        console.error(err);
        res.end();
    });

    req.on("close", () => {
        activeClient = false;
        stream.destroy();
        console.log("Client disconnected");
    });
};
