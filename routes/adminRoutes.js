const express = require('express');
const router = express.Router();

const requireAuth = require('../middleware/requireAuth');
const admin = require('../controllers/adminController');

router.get('/admin', requireAuth(['admin']), admin.dashboard);
router.get('/admin/questionnaires', requireAuth(['admin']), admin.listQuestionnaires);
router.get('/admin/questionnaires/new', requireAuth(['admin']), admin.showCreateQuestionnaire);
router.post('/admin/questionnaires', requireAuth(['admin']), admin.createQuestionnaire);
router.get('/admin/questionnaires/:id/edit', requireAuth(['admin']), admin.showEditQuestionnaire);
router.post('/admin/questionnaires/:id', requireAuth(['admin']), admin.updateQuestionnaire);
router.post('/admin/questionnaires/:id/delete', requireAuth(['admin']), admin.deleteQuestionnaire);
router.post('/admin/questionnaires/:id/questions', requireAuth(['admin']), admin.createQuestion);
router.post('/admin/questions/:id/delete', requireAuth(['admin']), admin.deleteQuestion);
router.post('/admin/questions/:id/update', requireAuth(['admin']), admin.updateQuestion);
router.post('/admin/questionnaires/:id/import', requireAuth(['admin']), admin.importQuestions);
// Résultats (frontend only for now)
router.get('/admin/resultats', requireAuth(['admin']), (req, res) => {
  res.render('admin/resultats/index', { activePage: 'resultats' });
});
router.post('/admin/questionnaires/:id/questions/delete', requireAuth(['admin']), admin.bulkDeleteQuestions);

router.post('/admin/questionnaires/:id/questions/bulk-delete', requireAuth(['admin']), admin.bulkDeleteQuestions);



module.exports = router;
