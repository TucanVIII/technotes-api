import express from "express";
const router = express.Router();
import {
  getAllNotes,
  createNewNote,
  updateNote,
  deleteNote,
} from "../controllers/notesControllers.js";

import jwtVerify from "../middleware/verifyJWT.js"

router.use(jwtVerify)

router
  .route("/")
  .get(getAllNotes)
  .post(createNewNote)
  .patch(updateNote)
  .delete(deleteNote);

export default router;
