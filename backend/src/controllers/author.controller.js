import * as authorService from '../services/author.service.js';
import { success } from '../utils/http.js';
export async function get(req, res) { return success(res, await authorService.getAuthor()); }
export async function update(req, res) { return success(res, await authorService.updateAuthor(req.body, req.user._id)); }
