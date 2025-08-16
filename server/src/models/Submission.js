import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionIndex: Number,
  selectedIndex: Number,
  correct: Boolean
}, { _id: false });

const submissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
  answers: [answerSchema],
  score: Number
}, { timestamps: true });

export default mongoose.model('Submission', submissionSchema);
