import multer from "multer";
import path from "path";
import fs from "fs";

// Create uploads folder if it doesn't exist
const uploadPath = "uploads";

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath);
}

/*
 * Only PDF and DOCX are accepted (Ponytail audit #3): text
 * extraction supports exactly those two, so legacy .doc is
 * rejected here with a clear message instead of failing after
 * upload. The stored filename always gets the validated
 * extension — never whatever extension the client claimed —
 * and the controller additionally checks magic bytes before
 * the file is used.
 */
const ALLOWED_TYPES = {
  ".pdf": "application/pdf",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadPath);
  },

  filename(req, file, cb) {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9);

    const ext = path
      .extname(file.originalname)
      .toLowerCase();

    cb(
      null,
      uniqueName + (ALLOWED_TYPES[ext] ? ext : ".bin")
    );
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path
    .extname(file.originalname)
    .toLowerCase();

  if (ext === ".doc") {
    return cb(
      new Error(
        "Legacy .doc files are not supported. Please upload a PDF or DOCX resume."
      ),
      false
    );
  }

  if (ALLOWED_TYPES[ext] && file.mimetype === ALLOWED_TYPES[ext]) {
    return cb(null, true);
  }

  return cb(
    new Error("Only PDF and DOCX files are allowed."),
    false
  );
};

const upload = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export default upload;
