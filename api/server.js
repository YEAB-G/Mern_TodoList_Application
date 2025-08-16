// api/server.js
import serverless from 'serverless-http';
import app, { connectDB } from '../server/src/app.js';

export const config = {
  api: { bodyParser: false }
};

let handler;
export default async function vercelHandler(req, res) {
  await connectDB();                 // ensure DB is ready on each cold start
  if (!handler) handler = serverless(app);
  return handler(req, res);
}
