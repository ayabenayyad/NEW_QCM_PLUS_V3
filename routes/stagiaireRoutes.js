const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const sc = require('../controllers/stagiaireController');

router.get('/stagiaire', requireAuth(['stagiaire','admin']), sc.dashboard);
router.post('/admin/stagiaires/:id/update', requireAuth(['admin']), sc.updateStagiaire);


module.exports = router;
