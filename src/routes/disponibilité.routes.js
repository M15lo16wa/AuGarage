const express = require('express');
const disponibiliteController = require('../controllers/disponibiliteController');
const authenticate = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

const router = express.Router();

router.get('/', disponibiliteController.list);
router.get('/semaine', disponibiliteController.getWeeklySchedule);
router.put('/semaine', authenticate, requireRole('RESPONSABLE'), disponibiliteController.updateWeeklySchedule);
router.get('/:id', disponibiliteController.getById);
router.post('/', authenticate, requireRole('RESPONSABLE'), disponibiliteController.create);
router.patch('/:id', authenticate, requireRole('RESPONSABLE'), disponibiliteController.update);
router.delete('/:id', authenticate, requireRole('RESPONSABLE'), disponibiliteController.remove);

module.exports = router;