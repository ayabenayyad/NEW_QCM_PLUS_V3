const { Questionnaire, Stagiaire, Attempt } = require('../models');

exports.dashboard = async (_req, res) => {
  const qcms = await Questionnaire.findAll({
    where: { is_active: true },
    order: [['id', 'DESC']]
  });

  res.render('stagiaire/dashboard', { 
    qcms,
    activePage: 'stagiaire'
  });
};

exports.updateStagiaire = async (req, res) => {
  try {
    const id = req.params.id;
    const { first_name, last_name, company } = req.body;

    await Stagiaire.update(
      { first_name, last_name, company },
      { where: { id } }
    );

    res.redirect('/admin/stagiaires?msg=UPDATED');
  } catch (err) {
    console.error('❌ Erreur lors de la mise à jour du stagiaire :', err);
    res.redirect('/admin/stagiaires?err=UPDATE_FAIL');
  }
};

