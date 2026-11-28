const express = require('express');
const clientController = require('../controllers/clientController');
const authenticate = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

const router = express.Router();

router.use(authenticate, requireRole('RESPONSABLE'));
router.get('/', clientController.list);
router.get('/:id', clientController.getById);

module.exports = router;
