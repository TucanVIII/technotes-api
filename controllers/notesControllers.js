import asyncHandler from "express-async-handler";
import UserModel from "../models/UserModel.js";
import NoteModel from "../models/NoteModel.js";

// @desc GET all notes
// @route GET /notes
// @access Private
const getAllNotes = asyncHandler(async (req, res) => {
  const notes = await NoteModel.find().lean();
  if (!notes?.length) {
    return res.status(404).json({ message: "Not notes found" });
  }
  // Add username before sending the response
  // Se puede eliminar este bloque de código y usar
  //.populate("user","username")
  const notesWithUsername = await Promise.all(
    notes.map(async (note) => {
      const user = await UserModel.findById(note.user).lean().exec();
      return { ...note, username: user.username };
    })
  );

  res.json(notesWithUsername);
});

// @desc POST all notes
// @route POST /notes
// @access Private
const createNewNote = asyncHandler(async (req, res) => {
  // La creación de un nuevo post está referenciado por el _id del usuario
  const { user, title, text } = req.body;
  if (!user || !title || !text) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const noteObject = { user, title, text };
  const note = await NoteModel.create(noteObject);
  if (note) {
    res.status(201).json({ message: `Note posted:${note}` });
  } else {
    res.status(400).json({ message: "Invalid post" });
  }
});

// @desc UPDATE all notes
// @route UPDATE /notes
// @access Private
const updateNote = asyncHandler(async (req, res) => {
  const { id, user, title, text, completed } = req.body;
  if (!id || !user || !title || !text || typeof completed !== "boolean") {
    return res.status(400).json({ message: "All fields are required" });
  }

  const note = await NoteModel.findById(id).exec();
  if (!note) {
    return res.status(400).json({ message: "Note not found" });
  }

  note.user = user;
  note.title = title;
  note.text = text;
  note.completed = completed;

  const updatedNote = await note.save();

  res.status(200).json({ message: "Note updated", note: updatedNote });
});

// @desc delete note
// @route DELETE /note
// @access Private
const deleteNote = asyncHandler(async (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ message: "Note ID required" });
  }

  const note = await NoteModel.findById(id).exec();
  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }
  await NoteModel.deleteOne({ _id: id });
  const reply = `Note "${note.title}" with ID: ${note._id} was deleted`;
  res.json({ message: reply });
});

export { getAllNotes, createNewNote, updateNote, deleteNote };
