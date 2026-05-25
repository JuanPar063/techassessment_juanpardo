const Joi = require('joi');

const EMAIL_OPTS = { tlds: { allow: false } };

const registerSchema = Joi.object({
  email: Joi.string().email(EMAIL_OPTS).required().messages({
    'string.email': 'Email inválido',
    'any.required': 'Email es requerido',
  }),
  password: Joi.string().min(8).required().messages({
    'string.min': 'Password debe tener al menos 8 caracteres',
    'any.required': 'Password es requerido',
  }),
  name: Joi.string().min(2).max(100).required().messages({
    'any.required': 'Nombre es requerido',
  }),
  phone: Joi.string().min(7).max(20).required().messages({
    'any.required': 'Teléfono es requerido',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email(EMAIL_OPTS).required(),
  password: Joi.string().required(),
});

const reservationSchema = Joi.object({
  clientName: Joi.string().min(2).max(100).required(),
  clientEmail: Joi.string().email(EMAIL_OPTS).required(),
  clientPhone: Joi.string().min(7).max(20).required(),
  reservationDate: Joi.date().greater('now').required().messages({
    'date.greater': 'La fecha debe ser en el futuro',
    'any.required': 'Fecha de reserva es requerida',
  }),
  numberOfPeople: Joi.number().integer().min(1).max(15).required().messages({
    'number.min': 'Debe ser al menos 1 persona',
    'number.max': 'Máximo 15 personas',
    'any.required': 'Número de personas es requerido',
  }),
  notes: Joi.string().max(500).optional().allow(''),
});

const updateReservationSchema = Joi.object({
  reservationDate: Joi.date().greater('now').optional(),
  numberOfPeople: Joi.number().integer().min(1).max(15).optional(),
  notes: Joi.string().max(500).optional().allow(''),
  status: Joi.string().valid('pending', 'confirmed', 'completed', 'cancelled').optional(),
}).min(1);

const tableSchema = Joi.object({
  tableNumber: Joi.number().integer().min(1).max(50).required(),
  capacity: Joi.number().integer().valid(2, 4, 6, 8, 10, 12).required(),
  location: Joi.string().valid('interior', 'terraza').required(),
});

const availabilitySchema = Joi.object({
  openingTime: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required(),
  closingTime: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required(),
  lastReservationTime: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required(),
  isOpen: Joi.boolean().required(),
});

function validate(schema, data) {
  const { error, value } = schema.validate(data, { abortEarly: false, stripUnknown: true });
  if (error) {
    const messages = error.details.map((d) => d.message).join('; ');
    const err = new Error(messages);
    err.statusCode = 400;
    throw err;
  }
  return value;
}

function validateEmail(email) {
  const { error } = Joi.string().email(EMAIL_OPTS).validate(email);
  return !error;
}

module.exports = {
  registerSchema,
  loginSchema,
  reservationSchema,
  updateReservationSchema,
  tableSchema,
  availabilitySchema,
  validate,
  validateEmail,
};
