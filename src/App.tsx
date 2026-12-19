import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import {
  ActionIcon, Alert, Badge, Button, Checkbox, Group, Modal, Progress, TextInput,
} from '@mantine/core';
import {
  IconArrowDownLeft, IconArrowLeft, IconArrowRight, IconArrowUpRight,
  IconCheck, IconChevronRight, IconCircleCheck, IconExternalLink, IconHeart,
  IconPlus, IconSparkles, IconTrash, IconX,
} from '@tabler/icons-react';
import { expansionNames, factionById, factions, type Expansion, type Faction, wikiUrl } from './factions';
import { createSession, loadSessions, nextFactionId, STORAGE_KEY, type Choice, type Session } from './sessions';

function dragChoice(x: number, y: number): Choice | null {
  return Math.abs(x) > 65 && Math.abs(x) > Math.abs(y) ? (x > 0 ? 'smash' : 'pass') : null;
}

function Emblem({ faction, small = false }: { faction: Faction; small?: boolean }) {
  const initials = faction.name.replace(/^The /, '').split(/[\s-]+/).filter((part) => !['of', 'the'].includes(part.toLowerCase())).map((part) => part[0]).slice(0, 3).join('');
  return (
    <div className={`emblem ${small ? 'emblem-small' : ''}`} style={{ '--faction-color': faction.color } as CSSProperties} role="img" aria-label={`Abstract emblem for ${faction.name}`}>
      <div className="emblem-stars" />
      <div className="orbit orbit-one" /><div className="orbit orbit-two" />
      <div className="emblem-center"><span>{initials}</span></div>
      {!small && <><span className="emblem-coordinate top">✦ &nbsp; FACTION ARCHIVE &nbsp; ✦</span><span className="emblem-coordinate bottom">TWILIGHT IMPERIUM · IV</span></>}
    </div>
  );
}

function FactionArtwork({ faction }: { faction: Faction }) {
  const [failed, setFailed] = useState(false);
  if (!faction.image || failed) {
    return <><Emblem faction={faction} /><div className="artwork-unavailable">ARTWORK UNAVAILABLE</div></>;
  }
  return <img className="faction-artwork" src={faction.image} alt={`${faction.name} faction artwork`} draggable={false} onError={() => setFailed(true)} />;
}

function App() {
  const [sessions, setSessions] = useState<Session[]>(() => {
    try { return loadSessions(); } catch { return []; }
  });
  const [storageError, setStorageError] = useState<string | null>(() => {
    try { loadSessions(); return null; } catch (error) {
      return error instanceof Error ? error.message : 'Unable to read local storage.';
    }
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [review, setReview] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [expansions, setExpansions] = useState<Expansion[]>(['base']);
  const pointerStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const active = sessions.find((session) => session.id === selectedId);
  const nextId = active && nextFactionId(active);
  const current = nextId ? factionById[nextId] : undefined;
  const completed = active ? Object.keys(active.choices).length : 0;
  const finished = !!active && completed === active.queue.length;
  const pendingChoice = dragOffset && dragChoice(dragOffset.x, dragOffset.y);

  useEffect(() => {
    pointerStart.current = null;
    setDragOffset(null);
  }, [selectedId, nextId, review, storageError]);

  function persist(updated: Session[]) {
    if (storageError) return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSessions(updated);
      return true;
    } catch {
      setStorageError('Could not save your sessions. Check your browser storage settings and reload to try again.');
      return false;
    }
  }

  function startSession() {
    if (expansions.length === 0) return;
    const session = createSession(name, expansions);
    if (!persist([session, ...sessions])) return;
    setSelectedId(session.id);
    setReview(false);
    setCreating(false);
    setName('');
    setExpansions(['base']);
  }

  function choose(choice: Choice) {
    if (!active || !current || review) return;
    pointerStart.current = null;
    setDragOffset(null);
    persist(sessions.map((session) => session.id === active.id
      ? { ...session, choices: { ...session.choices, [current.id]: choice } }
      : session));
  }

  useEffect(() => {
    if (!active || !current || review || creating || deleteId || storageError) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); choose('pass'); }
      if (event.key === 'ArrowRight') { event.preventDefault(); choose('smash'); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (storageError || pointerStart.current || !event.isPrimary || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest('a, button')) return;
    pointerStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    setDragOffset({ x: 0, y: 0 });
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (pointerStart.current?.id !== event.pointerId) return;
    setDragOffset({ x: event.clientX - pointerStart.current.x, y: event.clientY - pointerStart.current.y });
  }
  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!pointerStart.current || pointerStart.current.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.current.x;
    const dy = event.clientY - pointerStart.current.y;
    pointerStart.current = null;
    setDragOffset(null);
    const choice = dragChoice(dx, dy);
    if (choice) choose(choice);
  }
  function cancelPointer(event: PointerEvent<HTMLDivElement>) {
    if (pointerStart.current?.id !== event.pointerId) return;
    pointerStart.current = null;
    setDragOffset(null);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => { setSelectedId(null); setReview(false); }} aria-label="Go to home">
          <span className="brand-mark"><IconSparkles size={20} stroke={1.6} /></span>
          <span>THE GALACTIC <strong>GAVEL</strong><small>AN UNOFFICIAL TI4 EXPERIENCE</small></span>
        </button>
        <div className="topbar-right"><span className="live-dot" /> YOUR GALAXY, YOUR RULES <span className="top-divider" /><span className="local-label">✦ &nbsp; SAVED LOCALLY</span></div>
      </header>

      <main className="main-container">
        {storageError && <Alert color="red" title="Local storage unavailable" mb="xl">{storageError}</Alert>}
        {!active ? (
          <>
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow"><span /> THE ULTIMATE FACTION FACE-OFF</div>
                <h1>Choose your <em>allies.</em><br />Judge the <em>galaxy.</em></h1>
                <p>Some alliances are written in the stars. Others? Best left in the gravity rift. It’s time to make the hard calls.</p>
                <Button className="primary-button" size="md" leftSection={<IconPlus size={19} />} rightSection={<IconArrowRight size={17} />} onClick={() => setCreating(true)} disabled={!!storageError}>Start a new session</Button>
                <div className="hero-note"><IconSparkles size={15} /> NO ACCOUNTS. NO JUDGMENT. JUST VIBES.</div>
              </div>
              <div className="hero-art" aria-hidden="true">
                <div className="hero-orbit orbit-a" /><div className="hero-orbit orbit-b" />
                <span className="hero-star star-a">✦</span><span className="hero-star star-b">✧</span><span className="hero-star star-c">✦</span>
                <div className="planet"><div className="planet-inner">✦</div></div>
                <div className="floating-label label-top">✧ &nbsp; COSMIC COMPATIBILITY</div>
                <div className="floating-label label-bottom"><IconHeart size={15} fill="currentColor" /> &nbsp; IT’S COMPLICATED</div>
              </div>
              <div className="hero-index">01 / YOUR GALAXY AWAITS</div>
            </section>

            <section className="sessions-section">
              <div className="section-heading">
                <div><div className="eyebrow muted"><span /> YOUR PERSONAL ARCHIVE</div><h2>Your sessions <span className="session-count">{sessions.length.toString().padStart(2, '0')}</span></h2><p>Pick up where you left off, or revisit your choices.</p></div>
                {sessions.length > 0 && <Button variant="subtle" color="gray" leftSection={<IconPlus size={16} />} onClick={() => setCreating(true)} disabled={!!storageError}>New session</Button>}
              </div>
              {sessions.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon"><IconSparkles size={25} stroke={1.3} /></div>
                  <h3>A universe of possibilities</h3>
                  <p>No sessions yet. Gather your courage and start making some very important diplomatic decisions.</p>
                  <button className="text-link" onClick={() => setCreating(true)} disabled={!!storageError}>START YOUR FIRST SESSION <IconArrowRight size={15} /></button>
                </div>
              ) : (
                <div className="session-list">{sessions.map((session) => {
                  const done = Object.keys(session.choices).length;
                  const isDone = done === session.queue.length;
                  return <div className="session-row" key={session.id}>
                    <div className="session-icon">{isDone ? <IconCircleCheck size={23} /> : <IconSparkles size={23} />}</div>
                    <button className="session-info" onClick={() => { setSelectedId(session.id); setReview(isDone); }}>
                      <span className="session-title">{session.name} <Badge variant="light" color={isDone ? 'teal' : 'orange'} size="xs">{isDone ? 'COMPLETED' : 'IN PROGRESS'}</Badge></span>
                      <span>{new Date(session.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })} &nbsp;·&nbsp; {session.expansions.map((expansion) => expansionNames[expansion]).join(', ')}</span>
                    </button>
                    <div className="row-progress"><span>{done} / {session.queue.length} factions</span><Progress value={done / session.queue.length * 100} color="orange" size={4} /></div>
                    <ActionIcon variant="subtle" color="gray" aria-label={`Delete ${session.name}`} onClick={() => setDeleteId(session.id)}><IconTrash size={17} /></ActionIcon>
                    <ActionIcon variant="subtle" color="gray" aria-label={`${isDone ? 'Review' : 'Resume'} ${session.name}`} onClick={() => { setSelectedId(session.id); setReview(isDone); }}><IconChevronRight size={20} /></ActionIcon>
                  </div>;
                })}</div>
              )}
            </section>
          </>
        ) : (
          <section className="game">
            <button className="back-link" onClick={() => { setSelectedId(null); setReview(false); }}><IconArrowLeft size={16} /> ALL SESSIONS</button>
            <div className="game-heading">
              <div><div className="eyebrow"><span /> {review || finished ? 'THE RESULTS ARE IN' : 'THE GALAXY IS WAITING'}</div><h1>{review || finished ? <>Your cosmic <em>verdict.</em></> : <>Make your <em>choice.</em></>}</h1><p>{active.name} <span>·</span> {active.expansions.map((expansion) => expansionNames[expansion]).join(' + ')}</p></div>
              {!finished && <Button variant="subtle" color="gray" onClick={() => setReview(!review)}>{review ? 'Back to choices' : 'Review choices'} <IconArrowRight size={16} /></Button>}
            </div>
            <div className="progress-header"><span>YOUR PROGRESS</span><strong>{completed} <span>/ {active.queue.length} FACTIONS</span></strong></div>
            <Progress value={completed / active.queue.length * 100} color="orange" size={5} className="game-progress" />
            {review || finished ? (
              <div className="review-area">
                <div className="result-summary"><div><IconHeart size={20} /><strong>{Object.values(active.choices).filter((choice) => choice === 'smash').length}</strong><span>SMASHED</span></div><div><IconX size={20} /><strong>{Object.values(active.choices).filter((choice) => choice === 'pass').length}</strong><span>PASSED</span></div><div><IconSparkles size={20} /><strong>{active.queue.length - completed}</strong><span>REMAINING</span></div></div>
                {completed === 0 ? <div className="empty-state compact"><h3>No choices yet</h3><p>Your verdicts will appear here as you go.</p></div> : <div className="result-list">{active.queue.filter((id) => active.choices[id]).map((id) => {
                  const faction = factionById[id];
                  const choice = active.choices[id];
                  return <div className="result-row" key={id}><Emblem faction={faction} small /><div className="result-name"><strong>{faction.name}</strong><span>{expansionNames[faction.expansion]}</span></div><Badge color={choice === 'smash' ? 'orange' : 'gray'} variant="light" leftSection={choice === 'smash' ? <IconHeart size={11} /> : <IconX size={11} />}>{choice}</Badge><a href={wikiUrl(faction.name)} target="_blank" rel="noreferrer" aria-label={`Read about ${faction.name} on the wiki`}><IconExternalLink size={17} /></a></div>;
                })}</div>}
                {!finished && <Button className="primary-button" onClick={() => setReview(false)} rightSection={<IconArrowRight size={16} />}>Continue session</Button>}
                {finished && <Button variant="outline" color="gray" onClick={() => { setSelectedId(null); setReview(false); }}>Back to sessions</Button>}
              </div>
            ) : current && (
              <div className="play-area">
                <div className="side-hint left-hint"><span><IconArrowDownLeft size={20} /></span> SWIPE LEFT <strong>PASS</strong></div>
                <div className={`faction-card${dragOffset !== null ? ' is-dragging' : ''}`} style={{ transform: `translateX(${dragOffset?.x ?? 0}px) scale(${dragOffset ? 1.02 : 1})` }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={cancelPointer} onLostPointerCapture={cancelPointer}>
                  <div className="card-topline"><span>FACTION FILE &nbsp; / &nbsp; {String(completed + 1).padStart(2, '0')}</span><span>✦ &nbsp; CLASSIFIED</span></div>
                  {dragOffset && <div className={`drag-indicator${pendingChoice ? ` ${pendingChoice}` : ''}`}>{pendingChoice ? `RELEASE TO ${pendingChoice.toUpperCase()}` : 'DRAG LEFT OR RIGHT'}</div>}
                  <div className="swipe-target"><FactionArtwork key={current.id} faction={current} /></div>
                  <div className="card-details"><div className="faction-category"><span /> {expansionNames[current.expansion].toUpperCase()} &nbsp; / &nbsp; FACTION {String(completed + 1).padStart(2, '0')}</div><h2>{current.name}</h2><a href={wikiUrl(current.name)} target="_blank" rel="noreferrer">GET TO KNOW THEM <IconArrowUpRight size={14} /></a></div>
                  <div className="card-actions"><button className="choice-button pass" onClick={() => choose('pass')} disabled={!!storageError}><IconX size={22} /> PASS</button><button className="choice-button smash" onClick={() => choose('smash')} disabled={!!storageError}><IconHeart size={20} /> SMASH</button></div>
                </div>
                <div className="side-hint right-hint"><span><IconArrowUpRight size={20} /></span> SWIPE RIGHT <strong>SMASH</strong></div>
                <p className="keyboard-hint">USE YOUR <kbd>←</kbd> <kbd>→</kbd> ARROW KEYS OR SWIPE TO CHOOSE</p>
              </div>
            )}
          </section>
        )}
      </main>
      <footer><span>✦ &nbsp; THE GALACTIC GAVEL</span><span>MADE FOR THE SPACE BETWEEN TURNS &nbsp; / &nbsp; NOT AFFILIATED WITH FANTASY FLIGHT GAMES</span><span>YOUR CHOICES STAY ON THIS DEVICE</span></footer>

      <Modal opened={creating} onClose={() => setCreating(false)} title="Start a new session" centered>
        <p className="modal-intro">Every great alliance starts somewhere. Set up your faction pool and let the judging begin.</p>
        <TextInput label="SESSION NAME" placeholder="e.g. Galactic game night" value={name} onChange={(event) => setName(event.currentTarget.value)} maxLength={60} className="name-input" />
        <div className="form-label">CHOOSE YOUR FACTIONS</div>
        <p className="form-description">Select the sets to include in this session.</p>
        <div className="expansion-options">{(['base', 'pok', 'codex', 'edge'] as Expansion[]).map((expansion) => <label className="expansion-option" key={expansion}><Checkbox checked={expansions.includes(expansion)} onChange={(event) => setExpansions(event.currentTarget.checked ? [...expansions, expansion] : expansions.filter((item) => item !== expansion))} color="orange" /><span><strong>{expansionNames[expansion]}</strong><small>{factions.filter((faction) => faction.expansion === expansion).length} factions{expansion === 'edge' ? ' + Council Keleres' : ''}</small></span><IconCheck className="option-check" size={16} /></label>)}</div>
        {expansions.length === 0 && <p className="form-error">Select at least one set to start.</p>}
        <Button fullWidth className="primary-button modal-submit" rightSection={<IconArrowRight size={17} />} onClick={startSession} disabled={expansions.length === 0 || !!storageError}>Begin session</Button>
      </Modal>
      <Modal opened={deleteId !== null} onClose={() => setDeleteId(null)} title="Delete this session?" centered>
        <p className="modal-intro">This permanently removes the session and its choices from this browser.</p>
        <Group justify="flex-end"><Button variant="default" onClick={() => setDeleteId(null)}>Cancel</Button><Button color="red" onClick={() => { if (persist(sessions.filter((session) => session.id !== deleteId))) setDeleteId(null); }}>Delete session</Button></Group>
      </Modal>
    </div>
  );
}

export default App;
