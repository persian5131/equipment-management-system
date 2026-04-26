const express = require('express');
const router = express.Router();
const { getUsers, getUserById, createUser, updateUser, deleteUser } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { requireLevel } = require('../middleware/requireLevel');

router.use(authenticate);

router.get('/', requireLevel([2]), getUsers);
router.get('/:id', getUserById);
router.post('/', requireLevel([2]), createUser);
router.patch('/:id', requireLevel([2]), updateUser);
router.delete('/:id', requireLevel([2]), deleteUser);

module.exports = router;
