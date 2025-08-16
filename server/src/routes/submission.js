import { Router } from 'express';
import Submission from '../models/Submission.js';
import Quiz from '../models/Quiz.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.post('/:quizId', auth, async (req, res) => {
  const quiz = await Quiz.findById(req.params.quizId);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  const { answers } = req.body; // [{questionIndex, selectedIndex}]
  const evaluated = answers.map(a => ({
    questionIndex: a.questionIndex,
    selectedIndex: a.selectedIndex,
    correct: quiz.questions[a.questionIndex]?.correctIndex === a.selectedIndex
  }));
  const score = evaluated.filter(a => a.correct).length;
  const submission = await Submission.create({ user: req.user._id, quiz: quiz._id, answers: evaluated, score });
  res.status(201).json({ submissionId: submission._id, score, total: quiz.questions.length, answers: evaluated });
});

router.get('/my', auth, async (req, res) => {
  const subs = await Submission.find({ user: req.user._id }).populate('quiz', 'title');
  res.json(subs);
});

export default router;
