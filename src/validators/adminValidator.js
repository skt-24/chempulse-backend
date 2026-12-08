
const Joi = require('joi');
const ApiError = require('../utils/apiError');

const schemas = {
  // ======================================================
  // ARTICLES
  // ======================================================

  article: Joi.object({
    title: Joi.string()
      .trim()
      .max(200)
      .required(),

    slug: Joi.string()
      .trim()
      .lowercase(),

    excerpt: Joi.string()
      .trim()
      .max(500)
      .required(),

    content: Joi.string()
      .required(),

    author: Joi.object({
      name: Joi.string()
        .required(),

      bio: Joi.string()
        .allow(''),

      avatarUrl: Joi.string()
        .allow('')
    }).required(),

    category: Joi.string()
      .required(),

    topics: Joi.array()
      .items(Joi.string()),

    heroImage: Joi.object({
      url: Joi.string()
        .allow(''),

      caption: Joi.string()
        .allow('')
    }),

    status: Joi.string()
      .valid(
        'draft',
        'published',
        'archived'
      )
      .default('draft'),

    featured: Joi.boolean()
      .default(false),

    publishedAt: Joi.date()
      .allow(null),

    readTimeMinutes: Joi.number()
      .integer()
      .min(1)
      .default(3),

    isDemoData: Joi.boolean()
      .default(false),

    // ==================================================
    // SOURCE & ATTRIBUTION
    // ==================================================

    source: Joi.string()
      .allow(null)
      .default(null),

    externalId: Joi.string()
      .allow(null, '')
      .default(null),

    canonicalUrl: Joi.string()
      .uri({
        scheme: ['http', 'https']
      })
      .allow(null, '')
      .default(null),

    attributionText: Joi.string()
      .allow('')
      .default(''),

    license: Joi.string()
      .allow('')
      .default(''),

    // ==================================================
    // INGESTION METADATA
    // ==================================================

    ingestedAt: Joi.date()
      .allow(null)
      .default(null),

    ingestionStatus: Joi.string()
      .valid(
        'none',
        'pending_review',
        'approved',
        'rejected',
        'archived'
      )
      .default('none')
  }),

  // ======================================================
  // CATEGORIES
  // ======================================================

  category: Joi.object({
    name: Joi.string()
      .trim()
      .max(100)
      .required(),

    slug: Joi.string()
      .trim()
      .lowercase(),

    description: Joi.string()
      .trim()
      .max(500)
      .allow(''),

    icon: Joi.object({
      name: Joi.string()
        .default('flask'),

      url: Joi.string()
        .allow('')
    }),

    displayOrder: Joi.number()
      .integer()
      .default(0),

    parentCategory: Joi.string()
      .allow(null),

    active: Joi.boolean()
      .default(true),

    featured: Joi.boolean()
      .default(false)
  }),

  // ======================================================
  // TOPICS
  // ======================================================

  topic: Joi.object({
    name: Joi.string()
      .trim()
      .max(100)
      .required(),

    slug: Joi.string()
      .trim()
      .lowercase(),

    description: Joi.string()
      .trim()
      .allow(''),

    trendingScore: Joi.number()
      .default(0),

    isTrending: Joi.boolean()
      .default(false),

    active: Joi.boolean()
      .default(true)
  }),

  // ======================================================
  // MOLECULES
  // ======================================================

  molecule: Joi.object({
    name: Joi.string()
      .trim()
      .required(),

    slug: Joi.string()
      .trim()
      .lowercase(),

    formula: Joi.string()
      .trim()
      .required(),

    molarMass: Joi.number()
      .required(),

    description: Joi.string()
      .required(),

    structureImage: Joi.object({
      url: Joi.string()
        .allow(''),

      alt: Joi.string()
        .allow('')
    }),

    commonUses: Joi.array()
      .items(
        Joi.string()
          .trim()
      ),

    properties: Joi.object({
      density: Joi.string()
        .allow(''),

      meltingPoint: Joi.string()
        .allow(''),

      boilingPoint: Joi.string()
        .allow(''),

      appearance: Joi.string()
        .allow('')
    }),

    safetyNotes: Joi.string()
      .allow(''),

    featuredDate: Joi.date()
      .allow(null)
  }),

  // ======================================================
  // QUIZZES
  // ======================================================

  quiz: Joi.object({
    title: Joi.string()
      .trim()
      .required(),

    description: Joi.string()
      .allow(''),

    category: Joi.string()
      .allow(null),

    topic: Joi.string()
      .allow(null),

    difficulty: Joi.string()
      .valid(
        'easy',
        'medium',
        'hard'
      )
      .default('medium'),

    dateIndex: Joi.date()
      .allow(null),

    active: Joi.boolean()
      .default(true),

    questions: Joi.array()
      .items(
        Joi.object({
          _id: Joi.string().hex().length(24),

          questionText: Joi.string()
            .required(),

          options: Joi.array()
            .items(
              Joi.string()
                .required()
            )
            .min(2)
            .required(),

          correctOptionIndex: Joi.number()
            .integer()
            .min(0)
            .less(Joi.ref('options.length'))
            .required(),

          explanation: Joi.string()
            .required()
        })
      )
      .min(1)
      .required()
  }),

  // ======================================================
  // CATEGORY HUB
  // ======================================================

  hub: Joi.object({
    category: Joi.string()
      .required(),

    heroTitle: Joi.string()
      .required(),

    heroDescription: Joi.string()
      .required(),

    heroImageUrl: Joi.string()
      .allow(''),

    statistics: Joi.array()
      .items(
        Joi.object({
          label: Joi.string()
            .required(),

          value: Joi.string()
            .required(),

          unit: Joi.string()
            .allow(''),

          description: Joi.string()
            .allow('')
        })
      ),

    subtopics: Joi.array()
      .items(
        Joi.object({
          name: Joi.string()
            .required(),

          slug: Joi.string()
            .required(),

          description: Joi.string()
            .allow(''),

          icon: Joi.string()
            .allow('')
        })
      ),

    featuredArticles: Joi.array()
      .items(
        Joi.string()
      )
  }),

  // ======================================================
  // VINTAGE ARCHIVE
  // ======================================================

  vintage: Joi.object({
    title: Joi.string()
      .trim()
      .max(200)
      .required(),

    slug: Joi.string()
      .trim()
      .lowercase(),

    description: Joi.string()
      .trim()
      .max(500)
      .required(),

    date: Joi.string()
      .trim()
      .required(),

    category: Joi.string()
      .valid(
        'alchemy',
        'classic-labs',
        'archive-qa'
      )
      .required(),

    imageUrl: Joi.string()
      .allow(''),

    content: Joi.string()
      .required(),

    featured: Joi.boolean()
      .default(false),

    published: Joi.boolean()
      .default(true)
  })
};


// ======================================================
// ADMIN PAYLOAD VALIDATION
// ======================================================

const validateAdminPayload = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];

    // If no schema exists, skip validation.
    if (!schema) {
      return next();
    }

    const isUpdate =
      req.method === 'PUT' ||
      req.method === 'PATCH';

    /*
     * For updates, make every field optional.
     * This allows partial updates.
     */
    const validationSchema = isUpdate
      ? schema.fork(
          Object.keys(schema.describe().keys),
          (s) => s.optional()
        )
      : schema;

    const {
      error,
      value
    } = validationSchema.validate(
      req.body,
      {
        abortEarly: false,
        stripUnknown: true,
        noDefaults: isUpdate
      }
    );

    // Validation failed.
    if (error) {
      const details = error.details.map(
        (d) => d.message
      );

      return next(
        new ApiError(
          400,
          'Invalid administrative payload',
          'INVALID_INPUT',
          details
        )
      );
    }

    // Replace request body with validated data.
    req.body = value;

    next();
  };
};


module.exports = {
  validateAdminPayload
};
