const express = require('express');
const Joi = require('joi');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const Article = require('../models/Article');
const Category = require('../models/Category');
const Topic = require('../models/Topic');
const Molecule = require('../models/Molecule');
const Quiz = require('../models/Quiz');
const CategoryHub = require('../models/CategoryHub');
const Vintage = require('../models/Vintage');
const Media = require('../models/Media');
const User = require('../models/User');

// Mounted after the admin role check in adminRoutes.
const router = express.Router();
const collections = {
  articles: { model: Article, fields: 'title slug status ingestionStatus category updatedAt', search: ['title', 'slug'], populate: 'category' },
  categories: { model: Category, fields: 'name slug active featured', search: ['name', 'slug'] },
  topics: { model: Topic, fields: 'name slug active isTrending', search: ['name', 'slug'] },
  molecules: { model: Molecule, fields: 'name formula molarMass updatedAt', search: ['name', 'formula'] },
  quizzes: { model: Quiz, fields: 'title difficulty active dateIndex', search: ['title'], detail: '+questions.correctOptionIndex +questions.explanation' },
  hubs: { model: CategoryHub, fields: 'heroTitle category updatedAt', search: ['heroTitle'], populate: 'category' },
  vintage: { model: Vintage, fields: 'title category date published featured', search: ['title', 'slug'] },
  media: { model: Media, fields: 'originalName mimeType sizeBytes url folder createdAt', search: ['originalName'], readOnly: true },
  users: { model: User, fields: 'name email roles createdAt', search: ['name', 'email'], readOnly: true }
};

const listQuery = Joi.object({
  page: Joi.number().integer().min(1).max(100000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  q: Joi.string().trim().max(100).allow('').default(''),
  status: Joi.string().valid('draft', 'published', 'archived', 'pending_review')
});

for (const [name, collection] of Object.entries(collections)) {
  router.get('/' + name, async (req, res, next) => {
    try {
      const { error, value } = listQuery.validate(req.query);
      if (error) throw new ApiError(400, error.message, 'INVALID_INPUT');
      const { page, limit, q, status } = value;
      const filter = {};
      if (q) {
        const term = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = collection.search.map((key) => ({ [key]: { $regex: term, $options: 'i' } }));
      }
      if (name === 'articles' && status) {
        filter[status === 'pending_review' ? 'ingestionStatus' : 'status'] = status;
      }
      const query = collection.model.find(filter).select(collection.fields)
        .sort({ updatedAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit);
      if (collection.populate) query.populate(collection.populate, 'name');
      const [items, total] = await Promise.all([query.lean(), collection.model.countDocuments(filter)]);
      sendSuccess(res, 200, { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (err) {
      next(err);
    }
  });

  if (!collection.readOnly) {
    router.get('/' + name + '/:id', async (req, res, next) => {
      try {
        const query = collection.model.findById(req.params.id);
        if (collection.detail) query.select(collection.detail);
        const item = await query.lean();
        if (!item) throw new ApiError(404, 'Content item not found', 'CONTENT_NOT_FOUND');
        sendSuccess(res, 200, { item });
      } catch (err) {
        next(err);
      }
    });
  }
}

module.exports = router;
