import { Author } from '../models/Author.js';
export async function getAuthor() { return Author.findOne().select('-__v').lean(); }
export async function updateAuthor(input, userId) { return Author.findOneAndUpdate({}, { ...input, updatedBy: userId }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }); }
