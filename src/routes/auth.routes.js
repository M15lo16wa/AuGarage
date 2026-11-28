const express = require('express');
const authController = require('../controllers/authController');
const authenticate = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/register-responsable', authenticate, requireRole('RESPONSABLE'), authController.registerResponsable);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.getCurrentUser);
router.patch('/me', authenticate, authController.updateCurrentUser);
router.patch('/users/:id/status', authenticate, requireRole('RESPONSABLE'), authController.updateUserStatus);
router.delete('/users/:id', authenticate, requireRole('RESPONSABLE'), authController.deleteUser);
router.post('/logout', authenticate, authController.logout);

module.exports = router;