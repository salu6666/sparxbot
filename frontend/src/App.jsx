
import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

export default function App() {
  const [session, setSession] = useState(null);
  const [recovery, setRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [topic, setTopic] = useState('Algebra');
  const [question, setQuestion] = useState('');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        setSession(newSession);

        if (event === 'PASSWORD_RECOVERY') {
          setRecovery(true);
          setError('');
          setSuccess('');
        }
      }
    );

    supabase.auth.getSession().then(({ data: result }) => {
      setSession(result.session);
      setLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) setError(error.message);
    setBusy(false);
  }

  async function updatePassword(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 8) {
      setError('Your password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }

    setBusy(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccess('Password updated successfully! You can now use your new password.');
      setRecovery(false);
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await supabase.auth.signOut();
      setSession(null);
    }

    setBusy(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
  }

  if (loading) return <main className="center">Loading SparxBot...</main>;

  if (!supabase) {
    return (
      <main className="center">
        <div className="login-card">
          <h1>SparxBot</h1>
          <p>Supabase connection needs configuring.</p>
        </div>
      </main>
    );
  }

  if (recovery) {
    return (
      <main className="center">
        <form className="login-card" onSubmit={updatePassword}>
          <div className="logo">S</div>
          <h1>New password</h1>
          <p>Choose a new password for your SparxBot account.</p>

          <label>New password</label>
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="At least 8 characters"
            minLength={8}
            required
          />

          <label>Confirm new password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            placeholder="Enter it again"
            required
          />

          {error && <p className="error">{error}</p>}
          {success && <p>{success}</p>}

          <button disabled={busy}>
            {busy ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="center">
        <form className="login-card" onSubmit={login}>
          <div className="logo">S</div>
          <h1>SparxBot</h1>
          <p>Your personal maths assistant.</p>

          <label>Email address</label>
          <input
            type="email"
            placeholder="Your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {error && <p className="error">{error}</p>}
          {success && <p>{success}</p>}

          <button disabled={busy}>
            {busy ? 'Signing in...' : 'Sign in'}
          </button>

          <small>Private access only. Registration is disabled.</small>
        </form>
      </main>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>✦ SparxBot</h2>
        <p className="muted">PERSONAL WORKSPACE</p>
        <div className="nav active">▦ Dashboard</div>
        <div className="nav">▤ Homework assistance</div>
        <div className="nav">◷ Progress</div>
        <div className="nav">⚙ Settings</div>
        <button className="logout" onClick={logout}>Sign out</button>
      </aside>

      <main className="dashboard">
        <header>
          <div>
            <p className="muted">PERSONAL WORKSPACE</p>
            <h1>Dashboard</h1>
            <p>Welcome to your maths workspace.</p>
          </div>
          <span className="status">● Connected</span>
        </header>

        <section className="stats">
          <div className="stat"><span>Homework sessions</span><h2>0</h2></div>
          <div className="stat"><span>Questions practised</span><h2>0</h2></div>
          <div className="stat"><span>Topics studied</span><h2>0</h2></div>
        </section>

        <section className="panel">
          <h2>Maths assistance</h2>
          <p>Choose a topic and enter a question to get help.</p>

          <label>Topic</label>
          <select value={topic} onChange={e => setTopic(e.target.value)}>
            <option>Algebra</option>
            <option>Fractions</option>
            <option>Percentages</option>
            <option>Geometry</option>
            <option>Ratio</option>
            <option>Probability</option>
            <option>Statistics</option>
          </select>

          <label>Your question</label>
          <textarea
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="Enter a maths question..."
          />

          <button onClick={() => alert(
            question.trim()
              ? `Topic: ${topic}\n\nQuestion saved for assistance: ${question}`
              : 'Please enter a question first.'
          )}>
            Prepare question
          </button>
        </section>

        <footer>SparxBot · Personal maths workspace</footer>
      </main>
    </div>
  );
}
