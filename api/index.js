const express = require("express");
const app = express();
const dotenv = require("dotenv");
const helmet = require("helmet");
const morgan = require("morgan");
const multer = require("multer");
const userRoute = require("./routes/users");
const authRoute = require("./routes/auth");
const conversationRoute = require("./routes/conversations");
const messageRoute = require("./routes/messages");
const router = express.Router();
const path = require("path");
const connectDB = require('./config/db')

dotenv.config();

app.use("/images", express.static(path.join(__dirname, "public/images")));

//middleware
app.use(require("cors")({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(helmet());
app.use(morgan("common"));


//To upload images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/images");
  },
  filename: (req, file, cb) => {
    cb(null, req.body.name);
  },
});

const upload = multer({ storage: storage });

app.post("/api/upload", upload.single("file"), (req, res) => {
  try {
    return res.status(200).json("File uploded successfully");
  } catch (error) {
    console.error(error);
  }
});
//////

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/conversations", conversationRoute);
app.use("/api/messages", messageRoute);

async function start() {
  try {
    await connectDB();
    app.listen(8800, () => console.log("ChatApp API listening on port 8800"));
  } catch (error) {
    console.error("Could not start ChatApp API:", error.name === "Error" ? error.message : error.name);
    process.exitCode = 1;
  }
}

start();
