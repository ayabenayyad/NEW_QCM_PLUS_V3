const { sequelize, Questionnaire, Question, Choice, Attempt, AttemptAnswer } = require('../models');

// ============ Dashboard ============
exports.dashboard = async (req, res) => {
  const count = await Questionnaire.count();
  res.render('admin/dashboard', { count });
};

// ============ List Questionnaires ============
exports.listQuestionnaires = async (_req, res) => {
  const items = await Questionnaire.findAll({ order: [['id', 'DESC']] });
  res.render('admin/questionnaires/index', { 
    items,
    activePage: 'questionnaires' 
  });
};
// ============ Create Questionnaire ============
exports.showCreateQuestionnaire = (_req, res) => {
  res.render('admin/questionnaires/form', { item: null });
};

exports.createQuestionnaire = async (req, res) => {
  const { titre, description, duree_minutes, is_active } = req.body;
  await Questionnaire.create({
    titre,
    description,
    duree_minutes: Number(duree_minutes || 30),
    is_active: !!is_active
  });
  res.redirect('/admin/questionnaires');
};
// ============ Edit Questionnaire ============
exports.showEditQuestionnaire = async (req, res) => {
  try {
    const item = await Questionnaire.findByPk(req.params.id, {
      include: [
        {
          model: Question,
          as: 'Questions',
          include: [
            { model: Choice, as: 'Choices' }
          ],
        }
      ],
      order: [[{ model: Question, as: 'Questions' }, 'id', 'ASC']],
    });

    if (!item) return res.sendStatus(404);
    res.render('admin/questionnaires/form', { 
      item,
      questions: item.Questions || []
    });
  } catch (error) {
    console.error('Erreur lors du chargement du questionnaire:', error);
    res.status(500).send('Erreur lors du chargement du questionnaire.');
  }
};
// ============ Update Questionnaire ============
exports.updateQuestionnaire = async (req, res) => {
  const item = await Questionnaire.findByPk(req.params.id);
  if (!item) return res.sendStatus(404);

  const { titre, description, duree_minutes, is_active } = req.body;

  await item.update({
    titre,
    description,
    duree_minutes: Number(duree_minutes || 30),
    is_active: !!is_active
  });

  res.redirect('/admin/questionnaires');
};

// ============ Create Question ============
exports.createQuestion = async (req, res) => {
  try {
    const questionnaireId = req.params.id;
    const { enonce, type, choices, reponse_correcte } = req.body;

    const question = await Question.create({
      questionnaire_id: questionnaireId,
      enonce,
      type: type || 'single',
    });

    if (choices && Array.isArray(choices)) {
      for (const [index, choice] of choices.entries()) {
        const isCorrect =
          reponse_correcte &&
          choice.libelle.trim().toLowerCase() === reponse_correcte.trim().toLowerCase();

        await Choice.create({
          question_id: question.id,
          libelle: choice.libelle,
          is_correct: isCorrect,
          ordre: index + 1
        });
      }
    }

    res.redirect(`/admin/questionnaires/${questionnaireId}/edit`);
  } catch (error) {
    console.error('❌ Erreur lors de la création de la question:', error);
    res.status(500).send('Erreur lors de la création de la question.');
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    const questionId = req.params.id;
    const question = await Question.findByPk(questionId);
    if (!question) return res.status(404).send('Question introuvable.');
    const questionnaireId = question.questionnaire_id;
    await question.destroy();
    res.redirect(`/admin/questionnaires/${questionnaireId}/edit`);
  } catch (error) {
    console.error('Erreur lors de la suppression de la question:', error);
    res.status(500).send('Erreur serveur lors de la suppression.');
  }
};

exports.updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { enonce, reponse_correcte, choices } = req.body;
    const question = await Question.findByPk(id, {
      include: [{ model: Choice, as: 'Choices' }]
    });
    if (!question) return res.status(404).send('Question non trouvée.');
    await question.update({ enonce });
    if (choices && Array.isArray(choices)) {
      for (const [index, choiceData] of choices.entries()) {
        const choice = question.Choices[index];
        if (choice) {
          await choice.update({
            libelle: choiceData.libelle,
            is_correct:
              reponse_correcte &&
              choiceData.libelle.trim().toLowerCase() ===
                reponse_correcte.trim().toLowerCase(),
          });
        }
      }
    }
    res.redirect(`/admin/questionnaires/${question.questionnaire_id}/edit`);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la question :', error);
    res.status(500).send('Erreur lors de la mise à jour.');
  }
};
exports.importQuestions = async (req, res) => {
  try {
    const { questions } = req.body; // array of selected questions
    const questionnaireId = req.params.id;

    for (const q of questions) {
      const question = await Question.create({
        questionnaire_id: questionnaireId,
        enonce: q.enonce,
        type: q.type || 'single'
      });
      for (const [index, choice] of q.choices.entries()) {
        await Choice.create({
          question_id: question.id,
          libelle: choice.libelle,
          is_correct: choice.is_correct || false,
          ordre: index + 1
        });
      }
    }

    res.json({ success: true });
  } catch (err) {
    console.error('❌ Import error:', err);
    res.status(500).json({ success: false });
  }
};


// ============ Delete Questionnaire ============
exports.deleteQuestionnaire = async (req, res) => {
  await Questionnaire.destroy({ where: { id: req.params.id } });
  res.redirect('/admin/questionnaires');
};
exports.bulkDeleteQuestions = async (req, res) => {
  try {
    const questionnaireId = req.params.id;
    let { questionIds } = req.body;

    if (typeof questionIds === 'string') {
      questionIds = [questionIds];
    }

    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      req.flash('error', 'Aucune question sélectionnée');
      return res.redirect(`/admin/questionnaires/${questionnaireId}/edit`);
    }

    const ids = questionIds.map(id => parseInt(id));

    // Delete related choices first
    await Choice.destroy({ where: { question_id: ids } });
    // Then delete questions
    await Question.destroy({ where: { id: ids } });

    req.flash('success', `${ids.length} question(s) supprimée(s) avec succès`);
    res.redirect(`/admin/questionnaires/${questionnaireId}/edit`);
  } catch (error) {
    console.error('❌ Bulk delete error:', error);
    req.flash('error', 'Erreur lors de la suppression des questions');
    res.redirect(`/admin/questionnaires/${req.params.id}/edit`);
  }
};