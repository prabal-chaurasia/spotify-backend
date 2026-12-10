const app = require("./src/app")
const connectedDB = require("./src/db/db")

connectedDB()

app.listen(3000, () => {
    console.log("App is listening on port 3000");
})