import React, { useState } from 'react';
import './App.css';

export default function App() {
  const [sentence, setSentence] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function analyzeSentence(e) {
    if (e) e.preventDefault();
    const text = sentence.trim();
    if (!text) { setError('Please enter a sentence first.'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const response = await fetch('/api/sentiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sentence: text })
      });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError('Unable to analyze the sentence. Check the backend containers and try again.');
      console.error(err);
    } finally { setLoading(false); }
  }

  const polarity = result ? Number(result.polarity) : null;
  const label = polarity === null ? '' : polarity > 0.05 ? 'Positive' : polarity < -0.05 ? 'Negative' : 'Neutral';
  const hue = polarity === null ? 0 : Math.max(0, Math.min(120, (polarity + 1) * 60));

  return (
    <main className="page">
      <section className="panel">
        <div className="eyebrow">MICROSERVICE DEMO</div>
        <h1>Sentiment Analysis</h1>
        <p className="intro">Enter a sentence and let the application analyze its sentiment.</p>
        <form onSubmit={analyzeSentence}>
          <label htmlFor="sentence">Your sentence</label>
          <textarea id="sentence" rows="4" value={sentence} onChange={e => setSentence(e.target.value)} placeholder="Example: I love learning Docker and AWS." />
          <button type="submit" disabled={loading}>{loading ? 'Analyzing…' : 'Analyze sentiment'}</button>
        </form>
        {error && <div className="error" role="alert">{error}</div>}
        {result && <div className="result" style={{'--sentiment-color': `hsl(${hue}, 70%, 42%)`}}>
          <div className="result-label">Result: {label}</div>
          <p className="quoted">“{result.sentence}”</p>
          <p>Polarity score: <strong>{polarity.toFixed(3)}</strong></p>
          <div className="meter"><div style={{width: `${Math.max(0, Math.min(100, (polarity + 1) * 50))}%`}} /></div>
          <small>Polarity ranges from −1 (negative) to +1 (positive).</small>
        </div>}
        <footer>React frontend · Spring Boot API · Python Flask sentiment service</footer>
      </section>
    </main>
  );
}
