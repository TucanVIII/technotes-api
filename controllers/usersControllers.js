import userModel from "../models/UserModel.js";
import noteModel from "../models/NoteModel.js";
import asyncHandler from "express-async-handler";
import bcrypt from "bcrypt";

// @desc GET all users
// @route GET /users
// @access Private
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await userModel.find().select("-password").lean();
  if (!users?.length) {
    return res.status(404).json({ message: "Not users found" });
  }
  res.json(users);
});

// @desc Create new user
// @route POST /users
// @access Private
const createNewUser = asyncHandler(async (req, res) => {
  const { username, password, roles } = req.body;
  if (!username || !password ) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const duplicate = await userModel.findOne({ username }).collation({ locale:"en", strength:2}).lean().exec();
  if (duplicate) {
    return res.status(409).json({ message: "Duplicate username" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const userObject = (!Array.isArray(roles) || !roles.length) 
    ? { username, "password":hashedPassword} 
    : { username, "password": hashedPassword, roles };

  // Create and store new user
  const user = await userModel.create(userObject);
  if (user) {
    res.status(201).json({ message: `User created: ${username}` });
  } else {
    res.status(400).json({ message: "Invalid user data received" });
  }
});

// @desc Update a user
// @route PATCH /users
// @access Private
const updateUser = asyncHandler(async (req, res) => {
  const { id, username, roles, active, password } = req.body;
  if (
    !id ||
    !username ||
    !Array.isArray(roles) ||
    !roles.length ||
    typeof active !== "boolean"
  ) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const user = await userModel.findById(id).exec();
  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }

  const duplicate = await userModel.findOne({ username }).collation({ locale:"en", strength:2}).lean().exec();
  if (duplicate && duplicate?._id.toString() !== id) {
    res.status(400).json({ message: "Duplicate username" });
  }

  user.username = username;
  user.roles = roles;
  user.active = active;
  if (password) {
    user.password = await bcrypt.hash(password, 10);
  }

  const updatedUser = await user.save();

  res.json({ message: `${updatedUser.username} updated` });
});

// @desc delete user
// @route DELETE /users
// @access Private
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ message: "User ID required " });
  }

  const note = await noteModel.findOne({ user: id }).lean();
  if (note) {
    return res.status(400).json({ message: "User has assigned notes" });
  }

  const user = await userModel.findById(id).exec();
  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }

  const result = await userModel.deleteOne({"_id":id});
  const reply = `User ${user.username} with ${user.id} was deleted`

  res.json(reply )
});

export { getAllUsers, createNewUser, updateUser, deleteUser };
