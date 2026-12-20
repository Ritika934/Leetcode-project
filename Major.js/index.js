const express=require("express")
const cookieParser = require('cookie-parser')
const main = require("./db"); 
require('dotenv').config()
const redisclient=require("./userAuthent.js/redis")
const authRouter=require("./userAuthent.js/Authent");
const ProblemRouter=require("./Problem.js/problemCreator")
const submitRouter = require("./Problem.js/submit")
const aiRouter=require("./airouter")
const videoRouter=require("./video/videocreator");
const cors = require('cors');
const apiRouter = require("./userAuthent.js/googleapi");
const streakRouter=require("./streak/streakRouter")
const contestRouter=require("./contest/contestRouter")
const helmet = require('helmet');
const resumeRouter=require("./Resume/ResumeRouter") 
const app=express()

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
    credentials:true,
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS"));
    }
}))

app.use(helmet());


app.use(express.json())
app.use(cookieParser())

let servicesPromise;
function initializeServices() {
  if (!servicesPromise) {
    servicesPromise = Promise.all([
      main(),
      redisclient.isOpen ? Promise.resolve() : redisclient.connect(),
    ]).catch((error) => {
      servicesPromise = undefined;
      throw error;
    });
  }
  return servicesPromise;
}

app.use(async (_req, _res, next) => {
  try {
    await initializeServices();
    next();
  } catch (error) {
    next(error);
  }
});

app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
app.use("/user",authRouter);
app.use("/problem", ProblemRouter);
app.use("/submit", submitRouter );
app.use("/ai",aiRouter)
app.use("/video", videoRouter);
app.use("/resume",resumeRouter)
app.use("/api",apiRouter)
app.use("/streak",streakRouter)
app.use("/contest",contestRouter)

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: "Internal server error" });
});

if (require.main === module) {
  const port = Number(process.env.PORT || process.env.PORT_NUMBER || 3000);
  initializeServices()
    .then(() => app.listen(port, () => console.log(`API listening on port ${port}`)))
    .catch((error) => {
      console.error("Unable to start API:", error.message);
      process.exit(1);
    });
}

module.exports = app;
