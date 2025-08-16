// server/src/index.js
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import morgan from 'morgan';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import quizRoutes from './routes/quiz.js';
import submissionRoutes from './routes/submission.js';
import Quiz from './models/Quiz.js';
// import User from './models/User.js'; // If you want to attach createdBy to an admin

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => res.json({ ok: true, service: 'Quiz API' }));

app.use('/api/auth', authRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/submissions', submissionRoutes);

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/quiz_app';

mongoose.connect(MONGO_URI).then(async () => {
  console.log('Mongo connected');

  // --------- Seed default quiz if none exists ---------
  try {
    const quizCount = await Quiz.countDocuments();
    if (quizCount === 0) {
      const defaultQuiz = {
        title: 'General Knowledge Starter',
        description: 'A mix of quick, fun questions to get you going.',
        questions: [
          { prompt: 'What is the capital of France?', options: ['London', 'Berlin', 'Paris', 'Madrid'], correctIndex: 2 },
          { prompt: 'Which planet is known as the Red Planet?', options: ['Earth', 'Mars', 'Jupiter', 'Saturn'], correctIndex: 1 },
          { prompt: '2 + 2 equals?', options: ['3', '4', '5', '22'], correctIndex: 1 },
          { prompt: 'The chemical symbol for water is…', options: ['O2', 'CO2', 'H2O', 'NaCl'], correctIndex: 2 },
          { prompt: 'Who wrote “Romeo and Juliet”?', options: ['Charles Dickens', 'William Shakespeare', 'Mark Twain', 'Jane Austen'], correctIndex: 1 },
          { prompt: 'Largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], correctIndex: 2 },
          { prompt: 'Which gas do plants absorb?', options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Helium'], correctIndex: 1 },
          { prompt: 'What is the boiling point of water at sea level?', options: ['90°C', '100°C', '120°C', '80°C'], correctIndex: 1 },
          { prompt: 'How many continents are there?', options: ['5', '6', '7', '8'], correctIndex: 2 },
          { prompt: 'Fastest land animal?', options: ['Lion', 'Cheetah', 'Horse', 'Leopard'], correctIndex: 1 },
          { prompt: 'Which language has the most native speakers?', options: ['English', 'Mandarin Chinese', 'Spanish', 'Hindi'], correctIndex: 1 },
          { prompt: 'Which metal is liquid at room temperature?', options: ['Iron', 'Mercury', 'Aluminum', 'Copper'], correctIndex: 1 },
          { prompt: 'How many degrees in a right angle?', options: ['45°', '90°', '180°', '360°'], correctIndex: 1 },
          { prompt: 'Who painted the Mona Lisa?', options: ['Van Gogh', 'Picasso', 'Da Vinci', 'Rembrandt'], correctIndex: 2 },
          { prompt: 'What is the hardest natural substance?', options: ['Gold', 'Iron', 'Diamond', 'Quartz'], correctIndex: 2 },
          { prompt: 'Which country invented pizza (as we know it)?', options: ['France', 'USA', 'Italy', 'Greece'], correctIndex: 2 },
          { prompt: 'Primary colors of light are…', options: ['Red, Yellow, Blue', 'Red, Green, Blue', 'Cyan, Magenta, Yellow', 'Blue, Yellow, Black'], correctIndex: 1 },
          { prompt: 'What is the tallest mountain on Earth?', options: ['K2', 'Everest', 'Kangchenjunga', 'Lhotse'], correctIndex: 1 },
          { prompt: 'Which organ pumps blood?', options: ['Liver', 'Lungs', 'Heart', 'Kidneys'], correctIndex: 2 },
          { prompt: 'Which planet has rings most visibly?', options: ['Mars', 'Venus', 'Saturn', 'Neptune'], correctIndex: 2 },
          { prompt: 'What is the square root of 81?', options: ['7', '8', '9', '10'], correctIndex: 2 },
          { prompt: 'Which animal is a mammal?', options: ['Shark', 'Frog', 'Dolphin', 'Eagle'], correctIndex: 2 },
          { prompt: 'What is the largest desert?', options: ['Sahara', 'Gobi', 'Arctic', 'Kalahari'], correctIndex: 0 },
          { prompt: 'Currency of Japan?', options: ['Yuan', 'Yen', 'Won', 'Ruble'], correctIndex: 1 },
          { prompt: 'Which instrument has keys, pedals, and strings?', options: ['Guitar', 'Piano', 'Drums', 'Flute'], correctIndex: 1 },
          { prompt: 'Which blood type is a universal donor?', options: ['O-', 'O+', 'AB+', 'A-'], correctIndex: 0 },
          { prompt: 'How many bones are in an adult human body?', options: ['106', '206', '256', '306'], correctIndex: 1 },
          { prompt: 'What gas do humans need to breathe?', options: ['Nitrogen', 'Oxygen', 'Helium', 'Carbon Dioxide'], correctIndex: 1 },
          { prompt: 'Which continent is the Nile River in?', options: ['Asia', 'Africa', 'Europe', 'South America'], correctIndex: 1 },
          { prompt: 'Which scientist proposed the theory of relativity?', options: ['Newton', 'Einstein', 'Tesla', 'Curie'], correctIndex: 1 }
        ],
        createdBy: null
      };

      await Quiz.create(defaultQuiz);
      console.log('✅ Default quiz seeded with many questions.');
    }
  } catch (e) {
    console.error('Seeding error:', e);
  }

  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
}).catch(err => {
  console.error('Mongo error', err);
  process.exit(1);
});
