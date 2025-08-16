// client/src/main.jsx
import React, { useEffect, useState, createContext, useContext } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const AuthContext = createContext();
const useAuth = () => useContext(AuthContext);

function classNames(...xs){ return xs.filter(Boolean).join(' ') }

/* -------------------- Auth Provider -------------------- */
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (!token) return setUser(null);
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
  }, [token]);

  const login = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem('token', nextToken);
    localStorage.setItem('user', JSON.stringify(nextUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>;
}

/* -------------------- Shell (Header/Footer) -------------------- */
function Shell({ children }) {
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(true);

  useEffect(()=>{ document.documentElement.classList.toggle('dark', dark); }, [dark]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-black/5 bg-[rgb(var(--card))]/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-orange-600"></div>
            <span className="text-base sm:text-lg font-semibold">Quiz Master</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-outline" onClick={()=>setDark(d=>!d)}>
              {dark ? 'Light' : 'Dark'} mode
            </button>
            {user && (
              <>
                <span className="hidden sm:inline text-sm text-slate-600 dark:text-slate-300">
                  Hi, {user.name} ({user.role})
                </span>
                <button className="btn-outline" onClick={logout}>Logout</button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-4">{children}</main>

      <footer className="mx-auto max-w-6xl px-4 py-6 text-sm text-slate-500">
        Yeabsira Girma
      </footer>
    </div>
  );
}

/* -------------------- Reusable Panels/Empty -------------------- */
function EmptyState({ title, desc, action, onAction }) {
  return (
    <div className="card text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{desc}</p>
      {action && <button className="btn-primary mt-4" onClick={onAction}>{action}</button>}
    </div>
  )
}

function Panel({ title, children, actions }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <div className="flex gap-2">{actions}</div>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}

/* -------------------- Landing (Pre-login) -------------------- */
function Landing({ onShowRegister, onShowLogin }) {
  return (
    <>
      <div className="card mb-4 bg-gradient-to-br from-orange-500/10 to-teal-500/10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Level up your knowledge</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Take quick quizzes, track your progress, and challenge friends. Admins can create new quizzes in seconds.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="chip">General Knowledge</span>
              <span className="chip">Science</span>
              <span className="chip">Geography</span>
              <span className="chip">History</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" onClick={onShowRegister}>Create account</button>
            <button className="btn-outline" onClick={onShowLogin}>Sign in</button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card">
          <h3 className="font-semibold">Instant start</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            We include a ready-made General Knowledge quiz so you can start right away.
          </p>
        </div>
        <div className="card">
          <h3 className="font-semibold">Clean & fast</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Lightweight UI with bright orange + teal theme and compact spacing.
          </p>
        </div>
        <div className="card">
          <h3 className="font-semibold">Admin-friendly</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Create, edit, and manage quizzes with an easy builder.
          </p>
        </div>
      </div>
    </>
  );
}

/* -------------------- Auth Screens -------------------- */
function Login({ compact=false }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || 'Login failed');
    login(data.token, data.user);
  };

  return (
    <Panel title="Sign in">
      <form onSubmit={onSubmit} className="grid gap-3 max-w-md">
        <label className="label">Email</label>
        <input className="input" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
        <label className="label">Password</label>
        <input className="input" placeholder="••••••••" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn-primary mt-2" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        {error && <div className="text-red-600 text-sm">{error}</div>}
      </form>
    </Panel>
  );
}

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async e => {
    e.preventDefault();
    setMsg(''); setLoading(true);
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setMsg(data.error || 'Failed');
    setMsg('Registered! You can log in now.');
  };

  return (
    <Panel title="Create an account">
      <form onSubmit={onSubmit} className="grid gap-3 max-w-md">
        <label className="label">Name</label>
        <input className="input" placeholder="Jane Doe" value={name} onChange={e=>setName(e.target.value)} />
        <label className="label">Email</label>
        <input className="input" placeholder="jane@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
        <label className="label">Password</label>
        <input className="input" placeholder="••••••••" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <label className="label">Role</label>
        <select className="input" value={role} onChange={e=>setRole(e.target.value)}>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <button className="btn-primary mt-2" disabled={loading}>{loading ? 'Creating…' : 'Create account'}</button>
        {msg && <div className="text-sm mt-1">{msg}</div>}
      </form>
    </Panel>
  );
}

/* -------------------- Quizzes -------------------- */
function QuizCard({ quiz, onOpen }) {
  return (
    <div className="card hover:ring-2 hover:ring-orange-500/30 transition">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{quiz.title}</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{quiz.description || 'No description'}</p>
        </div>
        <button className="btn-outline" onClick={()=>onOpen(quiz._id)}>Open</button>
      </div>
    </div>
  )
}

function QuizList({ onOpen }) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async ()=>{
      const r = await fetch(`${API}/quizzes`);
      const data = await r.json();
      setQuizzes(data); setLoading(false);
    })();
  }, []);

  if (loading) return <EmptyState title="Loading quizzes…" desc="Fetching from the server." />;
  if (!quizzes.length) return <EmptyState title="No quizzes yet" desc="Ask an admin to create one." />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {quizzes.map(q => <QuizCard key={q._id} quiz={q} onOpen={onOpen} />)}
    </div>
  );
}

function TakeQuiz({ id, onClose }) {
  const { token } = useAuth();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetch(`${API}/quizzes/`+id).then(r=>r.json()).then(q=>{
      setQuiz(q);
      setAnswers(q.questions.map((_,i)=>({questionIndex:i, selectedIndex:-1})));
    });
  }, [id]);

  if (!quiz) return <EmptyState title="Loading…" desc="Preparing your quiz." />;

  const submit = async () => {
    const res = await fetch(`${API}/submissions/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ answers })
    });
    const data = await res.json();
    if (res.ok) setResult(data);
  };

  return (
    <Panel title={quiz.title} actions={<button className="btn-outline" onClick={onClose}>Close</button>}>
      {quiz.description && <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">{quiz.description}</p>}
      <div className="space-y-4">
        {quiz.questions.map((q,i)=>(
          <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
            <div className="font-medium">Q{i+1}. {q.prompt}</div>
            <div className="mt-2 grid gap-2">
              {q.options.map((opt,idx)=>(
                <label key={idx} className={classNames(
                  "flex items-center gap-2 rounded-xl border p-3 cursor-pointer transition",
                  answers[i]?.selectedIndex===idx
                    ? "border-orange-500 bg-orange-50/60 dark:bg-orange-500/10"
                    : "border-slate-200 dark:border-slate-700"
                )}>
                  <input
                    className="accent-orange"
                    type="radio"
                    name={`q${i}`}
                    checked={answers[i]?.selectedIndex===idx}
                    onChange={()=>{
                      const copy=[...answers]; copy[i]={questionIndex:i, selectedIndex:idx}; setAnswers(copy);
                    }}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button className="btn-primary" onClick={submit}>Submit</button>
        {result && <div className="text-sm">Score: <span className="font-semibold">{result.score}</span> / {result.total}</div>}
      </div>
    </Panel>
  );
}

/* -------------------- Admin Create Quiz -------------------- */
function AdminCreateQuiz() {
  const { token, user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState([
    { prompt:'2+2?', options:['3','4','5','22'], correctIndex:1 }
  ]);
  const [msg, setMsg] = useState('');

  if (!user || user.role !== 'admin') return null;

  const addQuestion = () => setQuestions(qs=>[...qs, { prompt:'', options:['','','',''], correctIndex:0 }]);

  const save = async () => {
    const res = await fetch(`${API}/quizzes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, description, questions })
    });
    const data = await res.json();
    setMsg(res.ok ? 'Saved!' : (data.error || 'Error'));
  };

  return (
    <Panel title="Admin: Create Quiz" actions={<button className="btn-outline" onClick={addQuestion}>Add question</button>}>
      <div className="grid gap-3">
        <input className="input" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
        <input className="input" placeholder="Short description" value={description} onChange={e=>setDescription(e.target.value)} />
        <div className="grid gap-3">
          {questions.map((q,i)=>(
            <div key={i} className="rounded-xl border border-dashed border-slate-300 dark:border-slate-600 p-4">
              <div className="text-sm font-semibold">Question {i+1}</div>
              <input className="input mt-2" placeholder="Prompt" value={q.prompt} onChange={e=>{
                const copy=[...questions]; copy[i].prompt=e.target.value; setQuestions(copy);
              }}/>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt,idx)=>(
                  <div key={idx} className="flex items-center gap-2">
                    <input className="input" placeholder={`Option ${idx+1}`} value={opt} onChange={e=>{
                      const copy=[...questions]; copy[i].options[idx]=e.target.value; setQuestions(copy);
                    }}/>
                    <label className="text-xs whitespace-nowrap flex items-center gap-1">
                      <input
                        type="radio"
                        className="accent-orange"
                        name={`correct${i}`}
                        checked={q.correctIndex===idx}
                        onChange={()=>{ const copy=[...questions]; copy[i].correctIndex=idx; setQuestions(copy); }}
                      />
                      correct
                    </label>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button className="btn-primary" onClick={save}>Save Quiz</button>
        {msg && <div className="text-sm mt-1">{msg}</div>}
      </div>
    </Panel>
  );
}

/* -------------------- My Results -------------------- */
function MyResults() {
  const { token } = useAuth();
  const [rows, setRows] = useState(null);

  useEffect(() => {
    (async () => {
      const r = await fetch(`${API}/submissions/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await r.json();
      setRows(data || []);
    })();
  }, [token]);

  if (rows === null) return <div className="card">Loading results…</div>;
  if (!rows.length) return <div className="card">No results yet — take a quiz to see your progress.</div>;

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">My Results</h2>
        <button className="btn-accent" onClick={()=>window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Take another quiz
        </button>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th className="py-2 pr-4">Quiz</th>
              <th className="py-2 pr-4">Score</th>
              <th className="py-2 pr-4">Taken</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r._id} className="border-t border-slate-200 dark:border-slate-700">
                <td className="py-2 pr-4">{r.quiz?.title || '—'}</td>
                <td className="py-2 pr-4">{r.score}</td>
                <td className="py-2 pr-4">{new Date(r.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------- App Content (Tabs + Landing) -------------------- */
function AppContent() {
  const { user } = useAuth();
  const [view, setView] = useState('list'); // list | take | results
  const [openId, setOpenId] = useState(null);

  // Pre-login landing with CTAs stacked with forms
  const [showRegister, setShowRegister] = useState(true);
  const [showLogin, setShowLogin] = useState(false);

  if (!user) {
    return (
      <>
        <Landing
          onShowRegister={() => { setShowRegister(true); setShowLogin(false); }}
          onShowLogin={() => { setShowLogin(true); setShowRegister(false); }}
        />
        <div className="grid gap-4 md:grid-cols-2 mt-4">
          {showRegister && <Register />}
          {showLogin && <Login />}
          {!showRegister && !showLogin && <Register />}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="card mb-4 bg-gradient-to-br from-orange-500/10 to-teal-500/10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Pick a quiz to start or review your previous results.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={()=>setView('list')}
              className={`btn-outline ${view==='list' ? 'ring-2 ring-orange-500' : ''}`}
            >
              Quizzes
            </button>
            <button
              onClick={()=>setView('results')}
              className={`btn-outline ${view==='results' ? 'ring-2 ring-orange-500' : ''}`}
            >
              My Results
            </button>
          </div>
        </div>
      </div>

      {view === 'list' && (
        <>
          <QuizList onOpen={(id)=>{ setOpenId(id); setView('take'); }} />
          <AdminCreateQuiz />
        </>
      )}
      {view === 'take' && openId && <TakeQuiz id={openId} onClose={()=>setView('list')} />}
      {view === 'results' && <MyResults />}
    </>
  );
}

/* -------------------- App Root -------------------- */
function App() {
  return (
    <Shell>
      <AppContent />
    </Shell>
  );
}

createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
