const express = require('express');
const { body } = require('express-validator');
const {
  getUsers,
  getUserById,
  updateUser,
  updateUserRole,
  uploadAvatar,
  deleteAvatar,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadImage } = require('../middleware/upload');
const { ROLES } = require('../models/User');

const router = express.Router();

router.use(protect);

router.get('/', authorize(ROLES.ADMIN), getUsers);

// Avatar upload / removal (self or administrator — enforced in the controller).
router.post('/:id/avatar', uploadImage, uploadAvatar);
router.delete('/:id/avatar', deleteAvatar);

router.get('/:id', getUserById);

const updateUserValidation = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('email').optional().trim().isEmail().withMessage('Please provide a valid email address'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  body('newPassword')
    .optional()
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters'),
];

router.put('/:id', updateUserValidation, validate, updateUser);

router.patch(
  '/:id/role',
  authorize(ROLES.ADMIN),
  [body('role').isIn(Object.values(ROLES)).withMessage('Invalid role')],
  validate,
  updateUserRole
);

module.exports = router;
