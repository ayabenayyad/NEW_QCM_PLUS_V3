const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const questionController = require('../controllers/questionController');

// ===== QUESTION ROUTES =====

// GET: List all questions for a questionnaire
router.get(
  '/admin/questionnaires/:qcmId/questions',
  requireAuth(['admin']),
  questionController.list
);

// GET: Show create question form
router.get(
  '/admin/questionnaires/:qcmId/questions/new',
  requireAuth(['admin']),
  questionController.showCreate
);

// POST: Create new question with choices
router.post(
  '/admin/questionnaires/:qcmId/questions',
  requireAuth(['admin']),
  questionController.create
);

// GET: Show edit question form
router.get(
  '/admin/questionnaires/:qcmId/questions/:id/edit',
  requireAuth(['admin']),
  questionController.showEdit
);

// POST: Update question with choices
router.post(
  '/admin/questionnaires/:qcmId/questions/:id',
  requireAuth(['admin']),
  questionController.update
);

// POST: Bulk delete questions
router.post(
  '/admin/questionnaires/:qcmId/questions/bulk-delete',
  requireAuth(['admin']),
  questionController.bulkDelete
);

// POST: Delete a single question
router.post(
  '/admin/questionnaires/:qcmId/questions/:id/delete',
  requireAuth(['admin']),
  questionController.remove
);

// POST: Import questions from JSON
router.post(
  '/admin/questionnaires/:qcmId/import',
  requireAuth(['admin']),
  questionController.importQuestions
);

// ===== CHOICE ROUTES =====

// GET: List choices for a question
router.get(
  '/admin/questions/:id/choices',
  requireAuth(['admin']),
  questionController.choices
);

// POST: Add choice to question
router.post(
  '/admin/questions/:id/choices',
  requireAuth(['admin']),
  questionController.addChoice
);

// POST: Update choice
router.post(
  '/admin/questions/:id/choices/:choiceId',
  requireAuth(['admin']),
  questionController.updateChoice
);

// POST: Delete choice
router.post(
  '/admin/questions/:id/choices/:choiceId/delete',
  requireAuth(['admin']),
  questionController.deleteChoice
);

// POST: Bulk delete choices
router.post(
  '/admin/questions/bulk-delete-choices',
  requireAuth(['admin']),
  questionController.bulkDeleteChoices
);

module.exports = router;
