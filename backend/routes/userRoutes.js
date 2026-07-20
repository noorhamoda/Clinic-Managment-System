const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.get('/search', userController.searchPatients);

module.exports = router;
