import express from "express";
import cors from "cors";
import multer from "multer";
import mysql from "mysql2";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Required for resolving file paths in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Serve schoolImages folder publicly
app.use("/schoolImages", express.static(path.join(__dirname, "schoolImages")));

// ✅ MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "12345678",
  database: process.env.DB_NAME || "schoolDB"
});


db.connect(err => {
  if (err) throw err;
  console.log("✅ Connected to MySQL Database");
});


// ✅ 🔽 WRITE THIS PART RIGHT HERE (after db.connect and before POST route)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "schoolImages"),  // Folder to store images
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname), // Unique filename
});

const upload = multer({ storage }); // Multer middleware setup


// ✅ POST route to add school (handles image upload)
app.post("/api/addSchool", upload.single("image"), (req, res) => {
  const { name, address, city, state, contact, email_id } = req.body;
  const image = req.file ? req.file.filename : null;

  const sql = "INSERT INTO schools (name, address, city, state, contact, image, email_id) VALUES (?, ?, ?, ?, ?, ?, ?)";
  db.query(sql, [name, address, city, state, contact, image, email_id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    res.status(200).json({ message: "School added successfully" });
  });
});


// ✅ GET route to show all schools
app.get("/api/schools", (req, res) => {
  const sql = "SELECT * FROM schools";
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    res.json(results);
  });
});


// ✅ Start the server
app.listen(3001, () => console.log("🚀 Backend running on http://localhost:3001"));
