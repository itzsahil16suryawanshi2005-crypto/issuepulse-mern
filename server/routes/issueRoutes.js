const express = require('express');
const {
  getIssues,
  getIssueStats,
  getIssueById,
  createIssue,
  updateIssue,
  deleteIssue,
} = require('../controllers/issueController');

const router = express.Router();

router.get('/stats', getIssueStats);
router.route('/').get(getIssues).post(createIssue);
router.route('/:id').get(getIssueById).put(updateIssue).delete(deleteIssue);

module.exports = router;
