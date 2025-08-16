// server/src/app.js
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import quizRoutes from './routes/quiz.js';
import submissionRoutes from './routes/submission.js';
import mongoose from 'mongoose';
import Quiz from './models/Quiz.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => res.json({ ok: true, service: 'Quiz API' }));
app.use('/api/auth', authRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/submissions', submissionRoutes);

/** ------- Mongo connection with global cache (serverless-safe) ------- */
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error('Missing MONGO_URI');
    cached.promise = mongoose.connect(uri).then((m) => m);
  }
  cached.conn = await cached.promise;

  // Seed a default quiz on cold start if DB is empty
  const quizCount = await Quiz.countDocuments();
  if (quizCount === 0) {
    await Quiz.create({
      title: 'General Knowledge Starter',
      description: 'A mix of quick, fun questions to get you going.',
      questions: [
        { prompt: 'What is the capital of France?', options: ['London','Berlin','Paris','Madrid'], correctIndex: 2 },
        { prompt: 'Which planet is known as the Red Planet?', options: ['Earth','Mars','Jupiter','Saturn'], correctIndex: 1 },
        { prompt: '2 + 2 equals?', options: ['3','4','5','22'], correctIndex: 1 },
        { prompt: 'The chemical symbol for water is…', options: ['O2','CO2','H2O','NaCl'], correctIndex: 2 },
        { prompt: 'Who wrote “Romeo and Juliet”?', options: ['Charles Dickens','William Shakespeare','Mark Twain','Jane Austen'], correctIndex: 1 },
        { prompt: 'Largest ocean on Earth?', options: ['Atlantic','Indian','Pacific','Arctic'], correctIndex: 2 },
        { prompt: 'Which gas do plants absorb?', options: ['Oxygen','Carbon Dioxide','Nitrogen','Helium'], correctIndex: 1 },
        { prompt: 'Boiling point of water at sea level?', options: ['90°C','100°C','120°C','80°C'], correctIndex: 1 },
        { prompt: 'How many continents are there?', options: ['5','6','7','8'], correctIndex: 2 },
        { prompt: 'Fastest land animal?', options: ['Lion','Cheetah','Horse','Leopard'], correctIndex: 1 },
        { prompt: 'Most native speakers language?', options: ['English','Mandarin Chinese','Spanish','Hindi'], correctIndex: 1 },
        { prompt: 'Metal liquid at room temp?', options: ['Iron','Mercury','Aluminum','Copper'], correctIndex: 1 },
        { prompt: 'Degrees in a right angle?', options: ['45°','90°','180°','360°'], correctIndex: 1 },
        { prompt: 'Who painted the Mona Lisa?', options: ['Van Gogh','Picasso','Da Vinci','Rembrandt'], correctIndex: 2 },
        { prompt: 'Hardest natural substance?', options: ['Gold','Iron','Diamond','Quartz'], correctIndex: 2 },
        { prompt: 'Which country invented modern pizza?', options: ['France','USA','Italy','Greece'], correctIndex: 2 },
        { prompt: 'Primary colors of light?', options: ['R,Y,B','R,G,B','C,M,Y','B,Y,K'], correctIndex: 1 },
        { prompt: 'Tallest mountain on Earth?', options: ['K2','Everest','Kangchenjunga','Lhotse'], correctIndex: 1 },
        { prompt: 'Which organ pumps blood?', options: ['Liver','Lungs','Heart','Kidneys'], correctIndex: 2 },
        { prompt: 'Planet with visible rings?', options: ['Mars','Venus','Saturn','Neptune'], correctIndex: 2 },
        { prompt: 'Square root of 81?', options: ['7','8','9','10'], correctIndex: 2 },
        { prompt: 'Which animal is a mammal?', options: ['Shark','Frog','Dolphin','Eagle'], correctIndex: 2 },
        { prompt: 'Largest desert?', options: ['Sahara','Gobi','Arctic','Kalahari'], correctIndex: 0 },
        { prompt: 'Currency of Japan?', options: ['Yuan','Yen','Won','Ruble'], correctIndex: 1 },
        { prompt: 'Instrument with keys, pedals, strings?', options: ['Guitar','Piano','Drums','Flute'], correctIndex: 1 },
        { prompt: 'Universal donor blood type?', options: ['O-','O+','AB+','A-'], correctIndex: 0 },
        { prompt: 'Bones in adult human body?', options: ['106','206','256','306'], correctIndex: 1 },
        { prompt: 'Gas humans need to breathe?', options: ['Nitrogen','Oxygen','Helium','CO2'], correctIndex: 1 },
        { prompt: 'Nile River continent?', options: ['Asia','Africa','Europe','S America'], correctIndex: 1 },
        { prompt: 'Theory of relativity by…?', options: ['Newton','Einstein','Tesla','Curie'], correctIndex: 1 },
      ],
      createdBy: null
    });
    console.log('✅ Default quiz seeded on cold start.');
  }

  return cached.conn;
}

export default app;
