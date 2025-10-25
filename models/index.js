const sequelize = require('../config/db');

const User = require('./User');
const Questionnaire = require('./Questionnaire');
const Question = require('./Question');
const Choice = require('./Choice');
const Attempt = require('./Attempt');
const AttemptAnswer = require('./AttemptAnswer');

/* ========= Associations avec cascade ========= */

Questionnaire.hasMany(Question, {
  foreignKey: 'questionnaire_id',
  as: 'Questions',
  onDelete: 'CASCADE',
  hooks: true,
});
Question.belongsTo(Questionnaire, {
  foreignKey: 'questionnaire_id',
  as: 'Questionnaire',
});

Question.hasMany(Choice, {
  foreignKey: 'question_id',
  as: 'Choices',
  onDelete: 'CASCADE',
  hooks: true,
});
Choice.belongsTo(Question, {
  foreignKey: 'question_id',
  as: 'Question',
});

User.hasMany(Attempt, {
  foreignKey: 'user_id',
  as: 'Attempts',
  onDelete: 'CASCADE',
  hooks: true,
});
Attempt.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'User',
});

Questionnaire.hasMany(Attempt, {
  foreignKey: 'questionnaire_id',
  as: 'Attempts',
  onDelete: 'CASCADE',
  hooks: true,
});
Attempt.belongsTo(Questionnaire, {
  foreignKey: 'questionnaire_id',
  as: 'Questionnaire',
});

Attempt.hasMany(AttemptAnswer, {
  foreignKey: 'attempt_id',
  as: 'Answers',
  onDelete: 'CASCADE',
  hooks: true,
});
AttemptAnswer.belongsTo(Attempt, {
  foreignKey: 'attempt_id',
  as: 'Attempt',
});

AttemptAnswer.belongsTo(Question, {
  foreignKey: 'question_id',
  as: 'Question',
});
AttemptAnswer.belongsTo(Choice, {
  foreignKey: 'choice_id',
  as: 'Choice',
});

module.exports = {
  sequelize,
  User,
  Questionnaire,
  Question,
  Choice,
  Attempt,
  AttemptAnswer,
};
