const express = require('express');
const auth = require('../middleware/auth');

function crudRouter(Model, populate = '') {
  const router = express.Router();
  router.use(auth);

  router.get('/', async (req, res, next) => {
    try {
      let query = Model.find().sort({ createdAt: -1 });
      if (populate) query = query.populate(populate);
      res.json(await query);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const record = await Model.create(req.body);
      res.status(201).json(record);
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const record = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!record) return res.status(404).json({ message: 'Record not found' });
      res.json(record);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const record = await Model.findByIdAndDelete(req.params.id);
      if (!record) return res.status(404).json({ message: 'Record not found' });
      res.json({ message: 'Record deleted' });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = crudRouter;