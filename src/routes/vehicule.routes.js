const express = require('express');
const vehiculeController = require('../controllers/vehiculeController');
const authenticate = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

const router = express.Router();

router.use(authenticate, requireRole('CLIENT','RESPONSABLE'));
router.get('/', vehiculeController.list);
router.get('/:id', vehiculeController.getById);
router.post('/', vehiculeController.create);
router.patch('/:id', vehiculeController.update);
router.delete('/:id', vehiculeController.remove);

module.exports = router;