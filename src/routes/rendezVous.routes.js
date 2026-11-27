const express = require('express');
const rendezVousController = require('../controllers/rendezVousController');
const authenticate = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

const router = express.Router();

router.use(authenticate);
router.get('/', rendezVousController.list);
router.get('/:id', rendezVousController.getById);
router.post('/', requireRole('CLIENT', 'RESPONSABLE'), rendezVousController.create);
router.patch('/:id/status', requireRole('RESPONSABLE'), rendezVousController.changeStatus);
router.patch('/:id/cancel', requireRole('CLIENT', 'RESPONSABLE'), rendezVousController.cancel);

module.exports = router;