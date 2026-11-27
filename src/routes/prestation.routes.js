const express = require('express');
const prestationController = require('../controllers/prestationController');
const authenticate = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

const router = express.Router();

router.get('/', prestationController.list);
router.get('/:id', prestationController.getById);
router.post('/', authenticate, requireRole('RESPONSABLE'), prestationController.create);
router.patch('/:id', authenticate, requireRole('RESPONSABLE'), prestationController.update);
router.delete('/:id', authenticate, requireRole('RESPONSABLE'), prestationController.remove);

module.exports = router;