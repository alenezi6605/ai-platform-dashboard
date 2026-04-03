import { useState, useEffect, useRef, useCallback } from 'react';
import { Terminal as TerminalIcon, Plus, Trash2, RefreshCw, Monitor, Wifi, WifiOff, ArrowLeft, Menu } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

// Use relative paths — nginx proxies /claude-web-api/ to claude-web service
const CLAUDE_WEB_BASE = '/claude-web-api';
const CLAUDE_WS_BASE = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/claude-web-ws`;

export default function ClaudeCodePage() {
  const { t, isRTL } = useLanguage();
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showSidebar, setShowSidebar] = useState(true);

  const terminalRef = useRef(null);
  const wsRef = useRef(null);
  const termRef = useRef(null);
  const fitAddonRef = useRef(null);

  // Responsive breakpoint listener
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Fetch sessions
  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${CLAUDE_WEB_BASE}/api/sessions`);
      if (!res.ok) throw new Error('Failed to fetch sessions');
      const data = await res.json();
      setSessions(data.sessions || []);
    } catch (err) {
      setError(err.message);
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Load xterm.js dynamically
  const loadXterm = useCallback(async () => {
    if (termRef.current) return termRef.current;

    // Dynamic imports for xterm
    const [xtermModule, fitModule] = await Promise.all([
      import('@xterm/xterm'),
      import('@xterm/addon-fit'),
    ]);
    // Import xterm CSS
    await import('@xterm/xterm/css/xterm.css');

    const mobileFontSize = window.innerWidth <= 768 ? 15 : 13;
    const term = new xtermModule.Terminal({
      cursorBlink: true,
      cursorStyle: 'bar',
      fontSize: mobileFontSize,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Menlo, Monaco, 'Courier New', monospace",
      lineHeight: 1.4,
      theme: {
        background: '#0E0E0E',
        foreground: '#FAFAF8',
        cursor: '#C19B4D',
        cursorAccent: '#0E0E0E',
        selectionBackground: 'rgba(193, 155, 77, 0.3)',
        selectionForeground: '#FAFAF8',
        black: '#0E0E0E',
        brightBlack: '#6B6B6B',
        white: '#FAFAF8',
        brightWhite: '#FFFFFF',
        yellow: '#C19B4D',
        brightYellow: '#E8A020',
        green: '#2A9E6A',
        brightGreen: '#3BC07E',
        red: '#D94F4F',
        brightRed: '#E87070',
        blue: '#5B8DEF',
        brightBlue: '#7CAAF5',
        cyan: '#5BC0C0',
        brightCyan: '#7ED8D8',
        magenta: '#B07EC0',
        brightMagenta: '#C898D8',
      },
      allowProposedApi: true,
      scrollback: 10000,
    });

    const fitAddon = new fitModule.FitAddon();
    term.loadAddon(fitAddon);

    termRef.current = term;
    fitAddonRef.current = fitAddon;
    return term;
  }, []);

  // Connect to a session via WebSocket
  const connectToSession = useCallback(async (sessionName) => {
    // Disconnect existing
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    // Clear terminal
    if (termRef.current) {
      termRef.current.dispose();
      termRef.current = null;
    }

    setActiveSession(sessionName);
    setConnected(false);
    if (isMobile) setShowSidebar(false);

    const term = await loadXterm();

    // Wait for DOM element to be ready
    await new Promise((r) => setTimeout(r, 100));

    if (terminalRef.current) {
      term.open(terminalRef.current);
      fitAddonRef.current?.fit();
    }

    const ws = new WebSocket(`${CLAUDE_WS_BASE}/ws/session/${encodeURIComponent(sessionName)}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      // Send initial resize
      if (fitAddonRef.current) {
        const dims = fitAddonRef.current.proposeDimensions();
        if (dims) {
          ws.send(JSON.stringify({ type: 'resize', cols: dims.cols, rows: dims.rows }));
        }
      }
    };

    ws.onmessage = (event) => {
      term.write(event.data);
    };

    ws.onclose = () => {
      setConnected(false);
      term.write('\r\n\x1b[33m[Disconnected from session]\x1b[0m\r\n');
    };

    ws.onerror = () => {
      setConnected(false);
      term.write('\r\n\x1b[31m[WebSocket error]\x1b[0m\r\n');
    };

    // Terminal input -> WebSocket
    term.onData((data) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'input', data }));
      }
    });

    // Handle terminal resize
    term.onResize(({ cols, rows }) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'resize', cols, rows }));
      }
    });

    // Fit on window resize
    const handleResize = () => {
      fitAddonRef.current?.fit();
    };
    window.addEventListener('resize', handleResize);

    // Store cleanup ref
    ws._cleanup = () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [loadXterm]);

  // Disconnect
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current._cleanup?.();
      wsRef.current.close();
      wsRef.current = null;
    }
    if (termRef.current) {
      termRef.current.dispose();
      termRef.current = null;
    }
    setActiveSession(null);
    setConnected(false);
    if (isMobile) setShowSidebar(true);
  }, [isMobile]);

  // Create session
  const createSession = async () => {
    const name = newSessionName.trim() || `claude-${Date.now()}`;
    setCreating(true);
    try {
      const res = await fetch(`${CLAUDE_WEB_BASE}/api/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create session');
      }
      setShowCreateModal(false);
      setNewSessionName('');
      await fetchSessions();
      // Auto-connect to new session
      connectToSession(name);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  // Delete session
  const deleteSession = async (name) => {
    if (!confirm(`Delete session "${name}"?`)) return;
    try {
      await fetch(`${CLAUDE_WEB_BASE}/api/sessions/${encodeURIComponent(name)}`, {
        method: 'DELETE',
      });
      if (activeSession === name) {
        disconnect();
      }
      await fetchSessions();
    } catch (err) {
      setError(err.message);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current._cleanup?.();
        wsRef.current.close();
      }
      if (termRef.current) {
        termRef.current.dispose();
      }
    };
  }, []);

  // Fit terminal when active session changes
  useEffect(() => {
    if (activeSession && fitAddonRef.current) {
      setTimeout(() => fitAddonRef.current?.fit(), 200);
    }
  }, [activeSession]);

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  // On mobile: show sidebar when no active session or showSidebar is true
  // On desktop: always show both
  const sidebarVisible = isMobile ? showSidebar : true;
  const terminalVisible = isMobile ? !showSidebar : true;

  return (
    <div className="page-body" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 0, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        padding: isMobile ? '14px 16px 12px' : '20px 28px 16px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface)',
        flexShrink: 0,
      }}>
        {!isMobile && (
          <div className="section-label">
            <span>CLAUDE CODE</span>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: isMobile ? 8 : 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12 }}>
            {isMobile && activeSession && !showSidebar && (
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => { disconnect(); setShowSidebar(true); }}
                style={{ padding: '6px', minWidth: 'unset' }}
              >
                <ArrowLeft size={18} strokeWidth={2} />
              </button>
            )}
            <h1 style={{ fontSize: isMobile ? 17 : 22, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
              Terminal
            </h1>
            {activeSession && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: isMobile ? '3px 8px' : '4px 12px',
                borderRadius: 'var(--radius-full)',
                background: connected ? 'var(--green-bg)' : 'var(--amber-bg)',
                fontSize: isMobile ? 10 : 11,
                fontWeight: 600,
              }}>
                {connected ? (
                  <Wifi size={isMobile ? 10 : 12} color="var(--green)" />
                ) : (
                  <WifiOff size={isMobile ? 10 : 12} color="var(--amber)" />
                )}
                <span style={{ color: connected ? 'var(--green)' : 'var(--amber)' }}>
                  {connected ? 'Live' : 'Off'}
                </span>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {(!isMobile || showSidebar) && (
              <>
                <button className="btn btn--ghost btn--sm" onClick={fetchSessions} title="Refresh sessions" style={isMobile ? { padding: '6px 10px' } : {}}>
                  <RefreshCw size={14} strokeWidth={1.75} />
                  {!isMobile && 'Refresh'}
                </button>
                <button className="btn btn--primary btn--sm" onClick={() => setShowCreateModal(true)} style={isMobile ? { padding: '6px 10px' } : {}}>
                  <Plus size={14} strokeWidth={1.75} />
                  {isMobile ? 'New' : 'New Session'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Body: sessions list + terminal */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Sessions sidebar */}
        {sidebarVisible && (
          <div style={{
            width: isMobile ? '100%' : 260,
            flexShrink: 0,
            borderRight: isMobile ? 'none' : (isRTL ? 'none' : '1px solid var(--border)'),
            borderLeft: isMobile ? 'none' : (isRTL ? '1px solid var(--border)' : 'none'),
            background: 'var(--surface)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold)' }}>
                Sessions
              </span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
              {loading ? (
                <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-light)', fontSize: 13 }}>
                  Loading...
                </div>
              ) : sessions.length === 0 ? (
                <div style={{ padding: 16, textAlign: 'center' }}>
                  <TerminalIcon size={32} color="var(--text-light)" strokeWidth={1} style={{ marginBottom: 8 }} />
                  <p style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 12 }}>No sessions found</p>
                  <button className="btn btn--primary btn--sm" onClick={() => setShowCreateModal(true)}>
                    <Plus size={12} /> Create
                  </button>
                </div>
              ) : (
                sessions.map((s) => (
                  <div
                    key={s.name}
                    onClick={() => connectToSession(s.name)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: isMobile ? '14px 14px' : '10px 12px',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      background: activeSession === s.name ? 'var(--gold-tint)' : 'transparent',
                      borderLeft: !isRTL && activeSession === s.name ? '3px solid var(--gold)' : !isRTL ? '3px solid transparent' : 'none',
                      borderRight: isRTL && activeSession === s.name ? '3px solid var(--gold)' : isRTL ? '3px solid transparent' : 'none',
                      marginBottom: isMobile ? 4 : 2,
                      transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (activeSession !== s.name) e.currentTarget.style.background = 'var(--neutral-light)';
                    }}
                    onMouseLeave={(e) => {
                      if (activeSession !== s.name) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{
                      width: isMobile ? 10 : 8, height: isMobile ? 10 : 8, borderRadius: '50%',
                      background: s.attached ? 'var(--green)' : 'var(--gold)',
                      flexShrink: 0,
                      boxShadow: s.attached ? '0 0 6px rgba(42,158,106,0.4)' : 'none',
                    }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="truncate" style={{
                        fontSize: isMobile ? 15 : 13,
                        fontWeight: activeSession === s.name ? 600 : 500,
                        color: activeSession === s.name ? 'var(--gold)' : 'var(--text-primary)',
                      }}>
                        {s.name}
                      </div>
                      <div style={{ fontSize: isMobile ? 12 : 11, color: 'var(--text-light)' }}>
                        {s.windows} window{s.windows !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteSession(s.name); }}
                      style={{
                        width: isMobile ? 36 : 24, height: isMobile ? 36 : 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: 'var(--radius-sm)', color: 'var(--text-light)',
                        opacity: isMobile ? 0.6 : 0.4, transition: 'opacity 0.15s',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = 'var(--red)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.opacity = isMobile ? '0.6' : '0.4'; e.currentTarget.style.color = 'var(--text-light)'; }}
                      title="Delete session"
                    >
                      <Trash2 size={isMobile ? 16 : 13} strokeWidth={1.75} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Terminal area */}
        {terminalVisible && (
          <div style={{ flex: 1, background: '#0E0E0E', position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {!activeSession ? (
              // Empty state
              <div style={{
                flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                gap: 16, padding: 32,
              }}>
                <div style={{
                  width: 72, height: 72, borderRadius: 'var(--radius-xl)', background: 'rgba(193,155,77,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Monitor size={32} color="#C19B4D" strokeWidth={1.25} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 16, fontWeight: 600, color: '#FAFAF8', marginBottom: 6 }}>
                    No active session
                  </p>
                  <p style={{ fontSize: 13, color: '#6B6B6B', maxWidth: 320, lineHeight: 1.6 }}>
                    Select a session from the sidebar to connect, or create a new one to start a Claude Code terminal.
                  </p>
                </div>
                <button className="btn btn--primary" onClick={() => setShowCreateModal(true)} style={{ marginTop: 8 }}>
                  <Plus size={14} strokeWidth={1.75} />
                  New Session
                </button>
              </div>
            ) : (
              <>
                {/* Session tab bar */}
                <div style={{
                  height: isMobile ? 40 : 36, flexShrink: 0, display: 'flex', alignItems: 'center',
                  padding: '0 12px', background: '#1A1A1A', borderBottom: '1px solid #2A2A2A',
                  gap: 8,
                }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: isMobile ? '5px 10px' : '4px 12px', borderRadius: 'var(--radius-sm)',
                    background: '#2A2A2A', fontSize: isMobile ? 13 : 12, color: '#C19B4D', fontWeight: 600,
                  }}>
                    <TerminalIcon size={12} />
                    {activeSession}
                  </div>
                  <div style={{ flex: 1 }} />
                  <button
                    onClick={disconnect}
                    style={{
                      fontSize: isMobile ? 12 : 11, color: '#6B6B6B', padding: isMobile ? '4px 12px' : '2px 8px',
                      borderRadius: 'var(--radius-sm)',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = '#FAFAF8'; e.currentTarget.style.background = '#2A2A2A'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = '#6B6B6B'; e.currentTarget.style.background = 'transparent'; }}
                  >
                    Disconnect
                  </button>
                </div>
                {/* xterm container */}
                <div
                  ref={terminalRef}
                  style={{ flex: 1, padding: '4px 0 0 4px', overflow: 'hidden' }}
                />
              </>
            )}
          </div>
        )}
      </div>

      {/* Error toast */}
      {error && (
        <div style={{
          position: 'fixed', bottom: 24, right: isRTL ? 'auto' : 24, left: isRTL ? 24 : 'auto',
          background: '#D94F4F', color: '#fff', padding: '10px 20px',
          borderRadius: 'var(--radius-lg)', fontSize: 13, fontWeight: 500,
          boxShadow: 'var(--shadow-lg)', zIndex: 1000,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          {error}
          <button onClick={() => setError(null)} style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>x</button>
        </div>
      )}

      {/* Create session modal */}
      {showCreateModal && (
        <>
          <div className="overlay" onClick={() => setShowCreateModal(false)} style={{ zIndex: 200 }} />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: isMobile ? 'calc(100% - 32px)' : 400, maxWidth: 400,
            background: 'var(--surface)', borderRadius: 'var(--radius-2xl)',
            border: '1px solid var(--border)', padding: 32, zIndex: 210,
            boxShadow: 'var(--shadow-xl)',
          }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 4, color: 'var(--text-primary)' }}>
              New Claude Code Session
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
              Creates a tmux session and launches Claude Code inside it. The session persists indefinitely on the server.
            </p>
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">Session Name</label>
              <input
                className="form-input"
                type="text"
                placeholder="e.g. claude-main"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') createSession(); }}
                autoFocus
              />
              <span className="form-helper">Leave empty for auto-generated name</span>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn--ghost" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="btn btn--primary" onClick={createSession} disabled={creating}>
                {creating ? 'Creating...' : 'Create Session'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
