const { Question, Choice, Questionnaire } = require('../models');

// ===== QUESTIONS =====

exports.list = async (req, res) => {
  try {
    const { qcmId } = req.params;

    const qcm = await Questionnaire.findByPk(qcmId);
    if (!qcm)
      return res.status(404).render('error', { message: 'Questionnaire not found' });

    const questions = await Question.findAll({
      where: { questionnaire_id: qcmId },
      include: [{ model: Choice, as: 'Choices' }],
      order: [['id', 'ASC']]
    });

   res.render('admin/questionnaires/form', {
  item: qcm,
  questions,
  messages: req.flash()
});

  } catch (error) {
    res.status(500).render('error', { message: error.message });
  }
};

exports.showCreate = async (req, res) => {
  try {
    const { qcmId } = req.params;

    const qcm = await Questionnaire.findByPk(qcmId);
    if (!qcm)
      return res.status(404).render('error', { message: 'Questionnaire not found' });

    res.render('admin/questions/form', {
      qcm,
      item: null,
      messages: req.flash()
    });
  } catch (error) {
    res.status(500).render('error', { message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { qcmId } = req.params;
    const { enonce, type, points, choices } = req.body;

    if (!enonce || !type) {
      req.flash('error', 'Les champs obligatoires sont manquants');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions/new`);
    }

    // Convert form inputs into an array if needed
    let choicesArray = Array.isArray(choices) ? choices : [];
    if (typeof choices === 'string') {
      try {
        choicesArray = JSON.parse(choices);
      } catch {
        choicesArray = [];
      }
    }

    if (choicesArray.length < 2 || choicesArray.length > 5) {
      req.flash('error', 'Les réponses doivent être entre 2 et 5');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions/new`);
    }

    const hasCorrectAnswer = choicesArray.some(c => c.is_correct);
    if (!hasCorrectAnswer) {
      req.flash('error', 'Au moins une bonne réponse est requise');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions/new`);
    }

    const question = await Question.create({
      questionnaire_id: qcmId,
      enonce,
      type,
      points: Number(points || 1)
    });

    for (let i = 0; i < choicesArray.length; i++) {
      await Choice.create({
        question_id: question.id,
        libelle: choicesArray[i].libelle,
        is_correct: !!choicesArray[i].is_correct,
        ordre: i + 1
      });
    }

    req.flash('success', 'Question ajoutée avec succès');
    res.redirect(`/admin/questionnaires/${qcmId}/questions`);
  } catch (error) {
    req.flash('error', error.message);
    res.redirect(`/admin/questionnaires/${req.params.qcmId}/questions/new`);
  }
};

exports.showEdit = async (req, res) => {
  try {
    const { qcmId, id } = req.params;

    const qcm = await Questionnaire.findByPk(qcmId);
    if (!qcm)
      return res.status(404).render('error', { message: 'Questionnaire not found' });

    const item = await Question.findByPk(id, {
      include: [{ model: Choice, as: 'Choices' }]
    });

    if (!item)
      return res.status(404).render('error', { message: 'Question not found' });

    res.render('admin/questions/form', {
      qcm,
      item,
      messages: req.flash()
    });
  } catch (error) {
    res.status(500).render('error', { message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { id, qcmId } = req.params;
    const { enonce, type, points, choices } = req.body;

    const item = await Question.findByPk(id);
    if (!item) {
      req.flash('error', 'Question introuvable');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions`);
    }

    if (!enonce || !type) {
      req.flash('error', 'Les champs obligatoires sont manquants');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions/${id}/edit`);
    }

    let choicesArray = Array.isArray(choices) ? choices : [];
    if (typeof choices === 'string') {
      try {
        choicesArray = JSON.parse(choices);
      } catch {
        choicesArray = [];
      }
    }

    if (choicesArray.length < 2 || choicesArray.length > 5) {
      req.flash('error', 'Les réponses doivent être entre 2 et 5');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions/${id}/edit`);
    }

    const hasCorrectAnswer = choicesArray.some(c => c.is_correct);
    if (!hasCorrectAnswer) {
      req.flash('error', 'Au moins une bonne réponse est requise');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions/${id}/edit`);
    }

    await item.update({
      enonce,
      type,
      points: Number(points || 1)
    });

    await Choice.destroy({ where: { question_id: item.id } });

    for (let i = 0; i < choicesArray.length; i++) {
      await Choice.create({
        question_id: item.id,
        libelle: choicesArray[i].libelle,
        is_correct: !!choicesArray[i].is_correct,
        ordre: i + 1
      });
    }

    req.flash('success', 'Question mise à jour avec succès');
    res.redirect(`/admin/questionnaires/${qcmId}/questions`);
  } catch (error) {
    req.flash('error', error.message);
    res.redirect(`/admin/questionnaires/${req.params.qcmId}/questions`);
  }
};

exports.remove = async (req, res) => {
  try {
    const { id, qcmId } = req.params;

    const item = await Question.findByPk(id);
    if (!item) {
      req.flash('error', 'Question introuvable');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions`);
    }

    await Choice.destroy({ where: { question_id: item.id } });
    await item.destroy();

    req.flash('success', 'Question supprimée avec succès');
    res.redirect(`/admin/questionnaires/${qcmId}/questions`);
  } catch (error) {
    req.flash('error', error.message);
    res.redirect(`/admin/questionnaires/${req.params.qcmId}/questions`);
  }
};

exports.bulkDelete = async (req, res) => {
  try {
    const { qcmId } = req.params;
    const { questionIds } = req.body;

    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      req.flash('error', 'Aucune question sélectionnée');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions`);
    }

    const ids = questionIds.map(id => parseInt(id));

    await Choice.destroy({ where: { question_id: ids } });
    await Question.destroy({ where: { id: ids } });

    req.flash('success', `${ids.length} question(s) supprimée(s) avec succès`);
    res.redirect(`/admin/questionnaires/${qcmId}/questions`);
  } catch (error) {
    req.flash('error', error.message);
    res.redirect(`/admin/questionnaires/${req.params.qcmId}/questions`);
  }
};

exports.importQuestions = async (req, res) => {
  try {
    const { qcmId } = req.params;
    const { questions } = req.body;

    if (!Array.isArray(questions) || questions.length === 0) {
      req.flash('error', 'Aucune question fournie');
      return res.redirect(`/admin/questionnaires/${qcmId}/questions`);
    }

    let createdCount = 0;

    for (const q of questions) {
      if (!q.enonce || !Array.isArray(q.choices) || q.choices.length < 2) continue;

      const question = await Question.create({
        questionnaire_id: qcmId,
        enonce: q.enonce,
        type: q.type || 'single',
        points: q.points || 1
      });

      for (let i = 0; i < q.choices.length; i++) {
        await Choice.create({
          question_id: question.id,
          libelle: q.choices[i].libelle,
          is_correct: !!q.choices[i].is_correct,
          ordre: i + 1
        });
      }

      createdCount++;
    }

    req.flash('success', `${createdCount} question(s) importée(s) avec succès`);
    res.redirect(`/admin/questionnaires/${qcmId}/questions`);
  } catch (error) {
    req.flash('error', error.message);
    res.redirect(`/admin/questionnaires/${req.params.qcmId}/questions`);
  }
};

// ===== CHOICES =====

exports.choices = async (req, res) => {
  try {
    const { id } = req.params;
    const q = await Question.findByPk(id);

    if (!q)
      return res.status(404).render('error', { message: 'Question not found' });

    const choices = await Choice.findAll({
      where: { question_id: id },
      order: [['ordre', 'ASC'], ['id', 'ASC']]
    });

    res.render('admin/questions/choices', {
      question: q,
      choices,
      messages: req.flash()
    });
  } catch (error) {
    res.status(500).render('error', { message: error.message });
  }
};
exports.addChoice = async (req, res) => {
  try {
    const { id } = req.params;
    const { libelle, is_correct } = req.body;

    if (!libelle) {
      req.flash('error', 'Label is required');
      return res.redirect(`/admin/questions/${id}/choices`);
    }

    // Get the max "ordre"
    const maxOrdre = await Choice.max('ordre', { where: { question_id: id } });

    await Choice.create({
      question_id: id,
      libelle,
      is_correct: !!is_correct,
      ordre: (maxOrdre || 0) + 1,
    });

    req.flash('success', 'Choice added successfully');
    res.redirect(`/admin/questions/${id}/choices`);
  } catch (error) {
    req.flash('error', error.message);
    res.redirect(`/admin/questions/${req.params.id}/choices`);
  }
};
exports.updateChoice = async (req, res) => {
  try {
    const { choiceId, id } = req.params;
    const { libelle, is_correct } = req.body;

    const choice = await Choice.findByPk(choiceId);
    if (!choice) {
      req.flash('error', 'Choice not found');
      return res.redirect(`/admin/questions/${id}/choices`);
    }

    await choice.update({
      libelle,
      is_correct: !!is_correct,
    });

    req.flash('success', 'Choice updated successfully');
    res.redirect(`/admin/questions/${id}/choices`);
  } catch (error) {
    req.flash('error', error.message);
    res.redirect(`/admin/questions/${req.params.id}/choices`);
  }
};

exports.deleteChoice = async (req, res) => {
  try {
    const { choiceId, id } = req.params;

    const choice = await Choice.findByPk(choiceId);
    if (!choice) {
      req.flash('error', 'Choice not found');
      return res.redirect(`/admin/questions/${id}/choices`);
    }

    await choice.destroy();

    req.flash('success', 'Choice deleted successfully');
    res.redirect(`/admin/questions/${id}/choices`);
  } catch (error) {
    req.flash('error', error.message);
    res.redirect(`/admin/questions/${req.params.id}/choices`);
  }
};

exports.bulkDeleteChoices = async (req, res) => {
  try {
    let { choiceIds } = req.body;

    if (typeof choiceIds === 'string') {
      choiceIds = JSON.parse(choiceIds);
    }

    if (!Array.isArray(choiceIds) || choiceIds.length === 0) {
      req.flash('error', 'No choices selected');
      return res.redirect(`/admin/questions`);
    }

    await Choice.destroy({
      where: { id: choiceIds },
    });

    req.flash('success', `${choiceIds.length} choice(s) deleted successfully`);
    res.redirect(`/admin/questions`);
  } catch (error) {
    req.flash('error', error.message);
    res.redirect(`/admin/questions`);
  }
};
