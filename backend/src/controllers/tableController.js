const tableService = require('../services/tableService');
const { validate, tableSchema } = require('../utils/validators');

async function list(req, res, next) {
  try {
    const tables = await tableService.getAllTables();
    res.status(200).json({ data: tables });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = validate(tableSchema, req.body);
    const table = await tableService.createTable(data);
    res.status(201).json({ table });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const allowed = ['capacity', 'location', 'status'];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([k]) => allowed.includes(k))
    );
    const table = await tableService.updateTable(req.params.id, updates);
    res.status(200).json({ table });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await tableService.deleteTable(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
