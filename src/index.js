import dotenv from "dotenv"
import app from "./app.js"
import connectDB from "./db/index.js"

dotenv.config({
    path: "./.env"  // incase index.js file is in other folder
});

const port = process.env.PORT || 3000 // here we accessing port from our env file or if we can't then use the port 3000

connectDB()
.then(()=>{
    app.listen(port, ()=>{
        console.log(`app is listening in port http://localhost:${port}`)
    })
})
.catch((error)=>{
    console.error("MongoDB connection error", error)
    process.exit(1)
})