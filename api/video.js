const fs = require("fs");
const path = require("path");

let activeClient = false;

// Redirect untuk client kedua
const REDIRECT_URL = "https://cuajqwfmbrb7jgt5jqkiob9t1k7bv2jr.oastify.com/video";

module.exports = async (req, res) => {

    if (req.method !== "GET") {
        return res.status(405).send("Method Not Allowed");
    }

    // Jika sudah ada client aktif
    if (activeClient) {
        console.log("Redirect second client");

        res.writeHead(302, {
            Location: REDIRECT_URL
        });

        return res.end();
    }

    const videoPath = path.join(process.cwd(), "public", "video.mp4");

    if (!fs.existsSync(videoPath)) {
        return res.status(404).send("Video not found");
    }

    activeClient = true;

    const stat = fs.statSync(videoPath);

    res.writeHead(200, {
        "Content-Type": "video/mp4",
        "Content-Length": stat.size
    });

    const stream = fs.createReadStream(videoPath);

    console.log("First client connected");

    stream.pipe(res);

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
