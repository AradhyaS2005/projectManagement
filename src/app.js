import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"

const app = express() // so we can use the expresss framework for routing

// following are the basic configurations
app.use(express.json({limit: "16kb"})) // middleware btw the server and the client
app.use(express.urlencoded({extended: true, limit: "16 kb"})) // turns the info client sent to the server into java script object
app.use(express.static("public")) // helps makes every static means which do not change, public to the browser

// cookie parser
app.use(cookieParser())

// cors configuration - it is security mechansim which ensures which websites can access resources from your server
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173", // so it allow our backend to communicate either throught the fronends mentioned in out env or the 5173 port
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))

// import the routes
import healthCheckRouter from "./routes/healthcheck.routes.js"
import authRouter  from "./routes/auth.routes.js"
app.use("/api/v1/healthcheck", healthCheckRouter)
app.use("/api/v1/auth", authRouter)

export default app
