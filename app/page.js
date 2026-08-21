'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { revisionQuestions } from '../data/revisionQuestions';
import { predictedTwoMarkQuestions } from '../data/predictedQuestions';
import { questionPapers } from '../data/questionPapers';
import { explanationLinks } from '../data/links';

// ── helpers ──────────────────────────────────────────────────────────────────
const TABS = ['Home', 'Topics', 'Revision', 'Predicted', 'Papers', 'AI Tutor'];
const TAB_ICONS = { Home: '🏠', Topics: '📖', Revision: '📚', Predicted: '🎯', Papers: '📄', 'AI Tutor': '🤖' };

function BottomNav({ tab, setTab }) {
  return (
    <nav className="bottom-nav">
      {TABS.map(t => (
        <button key={t} className={`bottom-nav-item ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
          <span className="bottom-nav-icon">{TAB_ICONS[t]}</span>
          <span className="bottom-nav-label">{t}</span>
        </button>
      ))}
    </nav>
  );
}
const DIFF_COLOR = { Easy: 'badge-green', Medium: 'badge-orange', Hard: 'badge-red' };
const PRI_COLOR  = { High: 'badge-red',   Medium: 'badge-orange', Low: 'badge-blue' };

function uniq(arr) { return [...new Set(arr)]; }

// ── QuestionModal ─────────────────────────────────────────────────────────────
function QuestionModal({ q, onClose, onAsk }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className={`badge ${DIFF_COLOR[q.difficulty] || 'badge-blue'}`}>{q.difficulty}</span>
            {q.unit && <span className="badge badge-blue" style={{marginLeft:6}}>{q.unit}</span>}
            {q.topic && <span style={{fontSize:12,color:'var(--text-3)',marginLeft:8}}>{q.topic}</span>}
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="modal-section">
            <div className="modal-section-label">📋 Question</div>
            <div className="modal-answer" style={{fontWeight:600,fontSize:16}}>{q.question}</div>
          </div>
          <div className="modal-section">
            <div className="modal-section-label">📝 Exam Answer</div>
            <div className="modal-answer">{q.examAnswer}</div>
          </div>
          {q.easyExplanation && (
            <div className="modal-section">
              <div className="modal-section-label">💡 Easy Explanation</div>
              <div className="modal-easy">{q.easyExplanation}</div>
            </div>
          )}
          <div className="modal-actions">
            <button className="btn btn-primary btn-sm" onClick={() => { onAsk(q.question); onClose(); }}>
              🤖 Ask AI Tutor
            </button>
            {q.explanationUrl && (
              <a href={q.explanationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                🔗 Full Explanation
              </a>
            )}
            <button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── QCard ─────────────────────────────────────────────────────────────────────
function QCard({ q, idx, onOpen }) {
  return (
    <div className="q-card" onClick={() => onOpen(q)}>
      <div className="q-num">#{String(idx + 1).padStart(2, '0')} · {q.topic || q.unit || ''}</div>
      <div className="q-text">{q.question}</div>
      <div className="q-meta">
        <span className={`badge ${DIFF_COLOR[q.difficulty] || 'badge-blue'}`}>{q.difficulty}</span>
        {q.priority && <span className={`badge ${PRI_COLOR[q.priority] || 'badge-purple'}`}>{q.priority} priority</span>}
        {q.marks && <span className="badge badge-blue">{q.marks}M</span>}
      </div>
      <div className="q-reveal">Tap to reveal answer →</div>
    </div>
  );
}

// ── Home Tab ──────────────────────────────────────────────────────────────────
function HomeTab({ setTab }) {

  return (
    <div>
      <div className="hero">
        <div className="section-tag">✨ GE5153 Python Programming</div>
        <h1>Ace Your Exam with <span className="gradient-text">Python Helper</span></h1>
        <p className="hero-subtitle">
          Premium AI-powered exam prep platform. Revision Q&A, predicted questions,
          practice papers, and a smart AI tutor — all in one place.
        </p>
        <div className="hero-btns">
          <button className="btn btn-primary" onClick={() => setTab('Revision')}>📚 Start Revision</button>
          <button className="btn btn-ghost" onClick={() => setTab('AI Tutor')}>🤖 Ask AI Tutor</button>
        </div>

      </div>
      <div className="container section-sm">
        <div className="section-header">
          <div className="section-tag">🚀 Quick Access</div>
          <h2>Everything You Need</h2>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:16}}>
          {[
            { tab:'Topics',   icon:'📖', title:'Important Topics',     desc:'14 key topics explained with ChatGPT — tap any to open.' },
            { tab:'Revision',  icon:'📚', title:'Revision Questions',    desc:'37 key Q&A with exam answers and easy explanations.' },
            { tab:'Predicted', icon:'🎯', title:'Predicted 2-Mark Qs',   desc:'High-priority questions likely to appear in the exam.' },
            { tab:'AI Tutor',  icon:'🤖', title:'AI Doubt Solver',       desc:'Ask anything — get instant, beginner-friendly answers.' },
          ].map(item => (
            <div key={item.tab} className="card" style={{cursor:'pointer'}} onClick={() => setTab(item.tab)}>
              <div style={{fontSize:32,marginBottom:12}}>{item.icon}</div>
              <h3 style={{marginBottom:6}}>{item.title}</h3>
              <p style={{fontSize:14,color:'var(--text-2)'}}>{item.desc}</p>
              <div className="q-reveal" style={{marginTop:12}}>Open →</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Revision Tab ──────────────────────────────────────────────────────────────
function RevisionTab({ onOpen }) {
  const [search, setSearch] = useState('');
  const [filterUnit, setFilterUnit] = useState('All');
  const [filterDiff, setFilterDiff] = useState('All');
  const units = ['All', ...uniq(revisionQuestions.map(q => q.unit))];
  const diffs = ['All', 'Easy', 'Medium', 'Hard'];
  const filtered = revisionQuestions.filter(q => {
    const s = search.toLowerCase();
    return (
      (filterUnit === 'All' || q.unit === filterUnit) &&
      (filterDiff === 'All' || q.difficulty === filterDiff) &&
      (!s || q.question.toLowerCase().includes(s) || q.topic?.toLowerCase().includes(s))
    );
  });
  return (
    <div className="container section-sm">
      <div className="section-header">
        <div className="section-tag">📚 Revision</div>
        <h2>Revision Questions</h2>
        <p className="section-desc">{revisionQuestions.length} key questions with exam answers and easy explanations.</p>
      </div>
      <input className="input" style={{marginBottom:16}} placeholder="🔍 Search questions…" value={search} onChange={e=>setSearch(e.target.value)} />
      <div className="filter-bar">
        {units.map(u => <button key={u} className={`chip ${filterUnit===u?'active':''}`} onClick={()=>setFilterUnit(u)}>{u}</button>)}
      </div>
      <div className="filter-bar">
        {diffs.map(d => <button key={d} className={`chip ${filterDiff===d?'active':''}`} onClick={()=>setFilterDiff(d)}>{d}</button>)}
      </div>
      <div style={{marginBottom:12,fontSize:13,color:'var(--text-3)'}}>Showing {filtered.length} of {revisionQuestions.length}</div>
      <div className="question-grid">
        {filtered.map((q, i) => <QCard key={q.id} q={q} idx={revisionQuestions.indexOf(q)} onOpen={onOpen} />)}
      </div>
      {filtered.length === 0 && <div style={{textAlign:'center',padding:'60px 0',color:'var(--text-3)'}}>No questions match your filters.</div>}
    </div>
  );
}

// ── Predicted Tab ─────────────────────────────────────────────────────────────
function PredictedTab({ onOpen }) {
  const [search, setSearch] = useState('');
  const [filterTopic, setFilterTopic] = useState('All');
  const [filterPri, setFilterPri] = useState('All');
  const topics = ['All', ...uniq(predictedTwoMarkQuestions.map(q => q.topic))];
  const priorities = ['All', 'High', 'Medium', 'Low'];
  const filtered = predictedTwoMarkQuestions.filter(q => {
    const s = search.toLowerCase();
    return (
      (filterTopic === 'All' || q.topic === filterTopic) &&
      (filterPri === 'All' || q.priority === filterPri) &&
      (!s || q.question.toLowerCase().includes(s))
    );
  });
  return (
    <div className="container section-sm">
      <div className="section-header">
        <div className="section-tag">🎯 Predicted</div>
        <h2>Predicted 2-Mark Questions</h2>
        <p className="section-desc">High-probability questions for the upcoming exam.</p>
      </div>
      <input className="input" style={{marginBottom:16}} placeholder="🔍 Search…" value={search} onChange={e=>setSearch(e.target.value)} />
      <div className="filter-bar">
        {priorities.map(p => <button key={p} className={`chip ${filterPri===p?'active':''}`} onClick={()=>setFilterPri(p)}>{p}</button>)}
      </div>
      <div className="filter-bar" style={{flexWrap:'wrap'}}>
        {topics.map(t => <button key={t} className={`chip ${filterTopic===t?'active':''}`} onClick={()=>setFilterTopic(t)}>{t}</button>)}
      </div>
      <div style={{marginBottom:12,fontSize:13,color:'var(--text-3)'}}>Showing {filtered.length} of {predictedTwoMarkQuestions.length}</div>
      <div className="question-grid">
        {filtered.map((q, i) => <QCard key={q.id} q={q} idx={predictedTwoMarkQuestions.indexOf(q)} onOpen={onOpen} />)}
      </div>
      {filtered.length === 0 && <div style={{textAlign:'center',padding:'60px 0',color:'var(--text-3)'}}>No questions match.</div>}
    </div>
  );
}

// ── Papers Tab ────────────────────────────────────────────────────────────────
const GDOCS_VIEWER = (url) =>
  `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;

function PapersTab() {
  return (
    <div className="container section-sm">
      <div className="section-header">
        <div className="section-tag">📄 Practice Papers</div>
        <h2>Question Papers & Answer Keys</h2>
        <p className="section-desc">Opens directly in your browser — no download needed.</p>
      </div>
      <div style={{display:'grid',gap:16}}>
        {questionPapers.map((p) => (
          <div key={p.id} className="card" style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
            <div>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
                <span style={{fontSize:24}}>📄</span>
                <h3 style={{fontSize:16}}>{p.examType}</h3>
                <span className="badge badge-purple">{p.year}</span>
              </div>
              <div style={{fontSize:13,color:'var(--text-2)'}}>{p.subject}</div>
              {p.weightage?.length > 0 && (
                <div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}>
                  {p.weightage.map(w => (
                    <span key={w.question} className={`badge ${DIFF_COLOR[w.difficulty]||'badge-blue'}`} style={{fontSize:11}}>
                      {w.question}: {w.marks}M
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
              <a href={GDOCS_VIEWER(p.questionPaperUrl)} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                📖 View Question Paper
              </a>
              <a href={GDOCS_VIEWER(p.answerKeyUrl)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                🗝️ View Answer Key
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── AI Tutor Tab ──────────────────────────────────────────────────────────────
function AITutorTab({ initialQ, clearInitialQ, messages, setMessages }) {
  const [input, setInput] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const fileRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  useEffect(() => {
    if (!initialQ) return;
    clearInitialQ();
    const autoMsg = initialQ;
    const hist = messages.filter((_, i) => i > 0);
    setMessages(prev => [...prev, { role: 'user', content: autoMsg }]);
    setLoading(true);
    (async () => {
      try {
        const fd = new FormData();
        fd.append('message', autoMsg);
        fd.append('history', JSON.stringify(hist));
        const res = await fetch('/api/ai', { method: 'POST', body: fd });
        const data = await res.json();
        setMessages(prev => [...prev, { role: 'ai', content: data.response || data.error || 'Something went wrong.' }]);
      } catch {
        setMessages(prev => [...prev, { role: 'ai', content: '⚠️ Network error. Please try again.' }]);
      }
      setLoading(false);
    })();
  }, [initialQ]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleImage = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setImage(f);
    setImagePreview(URL.createObjectURL(f));
  };

  const send = async () => {
    if (!input.trim() && !image) return;
    const userMsg = { role: 'user', content: input, imagePreview };
    const history = messages.filter(m => m.content !== messages[0].content);
    setMessages(prev => [...prev, userMsg]);
    setInput(''); setImage(null); setImagePreview(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('message', input);
      fd.append('history', JSON.stringify(history));
      if (image) fd.append('image', image);
      const res = await fetch('/api/ai', { method: 'POST', body: fd });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', content: data.response || data.error || 'Something went wrong.' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: '⚠️ Network error. Please try again.' }]);
    }
    setLoading(false);
  };

  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div className="container" style={{padding:'24px 24px'}}>
      <div className="chat-wrap">
        <div className="chat-header">
          <div className="bubble-avatar bubble-ai-avatar" style={{width:40,height:40,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20}}>🤖</div>
          <div>
            <div style={{fontWeight:700}}>StudyAI Tutor</div>
            <div style={{fontSize:12,color:'var(--green)'}}>● Online · GE5153 Expert</div>
          </div>
          <button className="btn btn-ghost btn-sm" style={{marginLeft:'auto'}} onClick={() => setMessages([messages[0]])}>
            🗑️ Clear
          </button>
        </div>
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`chat-bubble ${m.role}`}>
              <div className={`bubble-avatar ${m.role === 'ai' ? 'bubble-ai-avatar' : 'bubble-user-avatar'}`}>
                {m.role === 'ai' ? '🤖' : '👤'}
              </div>
              <div className="bubble-text">
                {m.imagePreview && <img src={m.imagePreview} alt="uploaded" style={{maxWidth:200,borderRadius:8,marginBottom:8,display:'block'}} />}
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
              </div>
            </div>
          ))}
          {loading && (
            <div className="chat-bubble ai">
              <div className="bubble-avatar bubble-ai-avatar">🤖</div>
              <div className="bubble-text">
                <div className="typing-indicator">
                  <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        {imagePreview && (
          <div style={{padding:'0 20px 8px',display:'flex',alignItems:'center',gap:8}}>
            <img src={imagePreview} alt="preview" style={{height:48,borderRadius:6,border:'1px solid var(--border-2)'}} />
            <button className="btn btn-ghost btn-sm" onClick={() => { setImage(null); setImagePreview(null); }}>✕ Remove</button>
          </div>
        )}
        <div className="chat-input-area">
          <div className="chat-input-box">
            <button className="btn btn-ghost btn-sm" style={{padding:'6px 10px',flexShrink:0}} onClick={() => fileRef.current?.click()} title="Upload image">
              📎
            </button>
            <input ref={fileRef} type="file" accept="image/*" style={{display:'none'}} onChange={handleImage} />
            <textarea
              ref={textRef}
              className="chat-textarea"
              placeholder="Ask a doubt, paste a question, or describe a concept…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKey}
              rows={1}
            />
            <button className="btn btn-primary btn-sm" style={{flexShrink:0}} onClick={send} disabled={loading || (!input.trim() && !image)}>
              {loading ? '…' : '↑ Send'}
            </button>
          </div>
          <div style={{fontSize:11,color:'var(--text-3)',textAlign:'center',marginTop:6}}>Enter to send · Shift+Enter for newline · 📎 to upload screenshot</div>
        </div>
      </div>
    </div>
  );
}

// ── Links Tab ─────────────────────────────────────────────────────────────────
function LinksTab() {
  const [filterCat, setFilterCat] = useState('All');
  const cats = ['All', ...uniq(explanationLinks.map(l => l.category))];
  const filtered = filterCat === 'All' ? explanationLinks : explanationLinks.filter(l => l.category === filterCat);
  return (
    <div className="container section-sm">
      <div className="section-header">
        <div className="section-tag">📖 Important Topics</div>
        <h2>Topics Explained</h2>
        <p className="section-desc">14 important topics with full ChatGPT explanations — click any to study.</p>
      </div>
      <div style={{
        display:'flex', alignItems:'center', gap:12,
        background:'rgba(124,58,237,0.08)', border:'1px solid rgba(124,58,237,0.2)',
        borderRadius:12, padding:'12px 18px', marginBottom:24,
        fontSize:14, color:'var(--text-2)'
      }}>
        <span style={{fontSize:22}}>👆</span>
        <span><strong style={{color:'var(--accent-2)'}}>Click on any topic</strong> below to open the full explanation — it'll open in a new tab so you can learn at your own pace.</span>
      </div>
      <div className="filter-bar">
        {cats.map(c => <button key={c} className={`chip ${filterCat===c?'active':''}`} onClick={()=>setFilterCat(c)}>{c}</button>)}
      </div>
      <div className="links-grid" style={{marginTop:16}}>
        {filtered.map(l => (
          <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className="link-card" style={{textDecoration:'none',color:'inherit'}}>
            <div className="link-card-info">
              <h4>{l.topic}</h4>
              <p>{l.category}</p>
            </div>
            <span style={{fontSize:20,flexShrink:0}}>↗</span>
          </a>
        ))}
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
const WELCOME_MSG = { role: 'ai', content: "👋 Hi! I'm **StudyAI**, your Python exam tutor. Ask me anything about GE5153 — I'll explain it simply with examples and give you exam-ready answers!\n\nYou can also upload a screenshot of a question 📸" };

export default function App() {
  const [tab, setTab] = useState('Home');
  const [modalQ, setModalQ] = useState(null);
  const [aiInitialQ, setAiInitialQ] = useState('');
  const [theme, setTheme] = useState('dark');
  const [chatMessages, setChatMessages] = useState([WELCOME_MSG]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const openModal = useCallback((q) => setModalQ(q), []);
  const closeModal = useCallback(() => setModalQ(null), []);

  const askAI = useCallback((q) => {
    setAiInitialQ(q);
    setTab('AI Tutor');
  }, []);

  const clearInitialQ = useCallback(() => setAiInitialQ(''), []);

  return (
    <>
      {/* Navbar */}
      <nav className="nav">
        <div className="container nav-inner">
          <div className="nav-logo gradient-text">Python Helper</div>
          <div className="nav-links">
            {TABS.map(t => (
              <button key={t} className={`nav-link ${tab===t?'active':''}`} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
          <div className="nav-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => setTheme(th => th==='dark'?'light':'dark')}>
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main>
        {tab === 'Home'      && <HomeTab setTab={setTab} />}
        {tab === 'Revision'  && <RevisionTab onOpen={openModal} />}
        {tab === 'Predicted' && <PredictedTab onOpen={openModal} />}
        {tab === 'Papers'    && <PapersTab />}
        {tab === 'AI Tutor'  && <AITutorTab initialQ={aiInitialQ} clearInitialQ={clearInitialQ} messages={chatMessages} setMessages={setChatMessages} />}
        {tab === 'Topics'    && <LinksTab />}
      </main>

      {/* Footer */}
      <footer>
        <div className="container">
          <div className="footer-bottom">
            <span>© 2026 Python Helper · GE5153 Python Programming Exam Prep</span>
            <span style={{color:'var(--accent)'}}>Built for Anna University Students ❤️</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <BottomNav tab={tab} setTab={setTab} />

      {/* Modal */}
      {modalQ && <QuestionModal q={modalQ} onClose={closeModal} onAsk={askAI} />}
    </>
  );
}
