const {ImageKit} = require("@imagekit/nodejs")
require("dotenv").config()

const ImageKitClient = new ImageKit ({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY
})

async function uploadFile(file) {
    const result = await ImageKitClient.files.upload({
        file,
        fileName: "music" + Date.now(),
        folder: "Backend/07_spotify/music"
    })

    return result;
}

module.exports = uploadFile;