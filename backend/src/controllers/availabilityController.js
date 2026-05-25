const availabilityService = require('../services/availabilityService');
const { validate, availabilitySchema } = require('../utils/validators');

async function get(req, res, next) {
  try {
    const data = await availabilityService.getRestaurantAvailability();
    res.status(200).json({ availability: data });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const dayOfWeek = parseInt(req.params.dayOfWeek);
    if (isNaN(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      return res.status(400).json({ error: 'dayOfWeek debe ser 0-6' });
    }
    const data = validate(availabilitySchema, req.body);
    const availability = await availabilityService.updateAvailability({ dayOfWeek, ...data });
    res.status(200).json({ availability });
  } catch (err) {
    next(err);
  }
}

module.exports = { get, update };
