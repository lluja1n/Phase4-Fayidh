// M5 – Categories: everyone can read them; only the admin can add, edit or delete (FR 3.4.8, 3.4.9).
import Category from '../models/Category.js';
import Listing from '../models/Listing.js';
import { conflict, notFoundError } from '../middleware/errorHandler.js';

const duplicate = () => conflict('This category already exists.', { fields: { name: 'This category already exists.' } });

async function nameIsTaken(name, exceptId) {
  const existing = await Category.findOne({ nameLower: String(name).trim().toLowerCase() });
  return Boolean(existing && String(existing._id) !== String(exceptId));
}

export async function list(req, res) {
  res.json(await Category.find().sort({ name: 1 }));
}

export async function create(req, res) {
  if (await nameIsTaken(req.body.name)) throw duplicate();
  const category = await Category.create({ name: req.body.name, description: req.body.description || '' });
  res.status(201).json({ category, message: 'Category added successfully.' });
}

export async function update(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw notFoundError('Category not found.');
  if (await nameIsTaken(req.body.name, category._id)) throw duplicate();
  category.name = req.body.name;
  if (req.body.description !== undefined) category.description = req.body.description;
  await category.save();
  res.json({ category, message: 'Category updated successfully.' });
}

// A category that is used by any listing cannot be deleted.
export async function remove(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw notFoundError('Category not found.');
  if (await Listing.exists({ categoryId: category._id })) {
    throw conflict('This category is used by listings and cannot be deleted.', { code: 'in-use' });
  }
  await Category.deleteOne({ _id: category._id });
  res.json({ message: 'Category deleted successfully.' });
}