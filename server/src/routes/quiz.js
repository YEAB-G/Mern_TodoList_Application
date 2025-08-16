import { Router } from 'express';
import Quiz from '../models/Quiz.js';
import { auth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  const quizzes = await Quiz.find().select('title description createdAt');
  res.json(quizzes);
});

router.get('/:id', async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Not found' });
  res.json(quiz);
});

router.post('/', auth, requireAdmin, async (req, res) => {
  const { title, description, questions } = req.body;
  const quiz = await Quiz.create({ title, description, questions, createdBy: req.user._id });
  res.status(201).json(quiz);
});

router.put('/:id', auth, requireAdmin, async (req, res) => {
  const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!quiz) return res.status(404).json({ error: 'Not found' });
  res.json(quiz);
});

router.delete('/:id', auth, requireAdmin, async (req, res) => {
  const ok = await Quiz.findByIdAndDelete(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
