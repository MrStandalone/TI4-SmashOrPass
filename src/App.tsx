import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  ActionIcon, Alert, Anchor, Avatar, Badge, Button, Card, Center, Checkbox, Container,
  Divider, Group, Kbd, Modal, Paper, Progress, Stack, Text, TextInput, Title, UnstyledButton,
} from '@mantine/core';
import {
  IconArrowLeft, IconArrowRight, IconExternalLink, IconHeart, IconPlus, IconTrash, IconX,
} from '@tabler/icons-react';
import { expansionNames, factionById, factions, type Expansion, type Faction, wikiUrl } from './factions';
import { createSession, loadSessions, nextFactionId, STORAGE_KEY, type Choice, type Session } from './sessions';
import { dragChoice, dragRotation } from './swipe';

function FactionAvatar({ faction, size = 'md' }: { faction: Faction; size?: 'md' | 'xl' }) {
  const initials = faction.name.replace(/^The /, '').split(/[\s-]+/).filter((part) => !['of', 'the'].includes(part.toLowerCase())).map((part) => part[0]).slice(0, 3).join('');
  return <Avatar size={size} radius="sm" color="gray" aria-label={`Initials for ${faction.name}`}>{initials}</Avatar>;
}

function FactionArtwork({ faction }: { faction: Faction }) {
  const [failed, setFailed] = useState(false);
  if (!faction.image || failed) {
    return <Center className="artwork-placeholder"><Stack align="center" gap="xs"><FactionAvatar faction={faction} size="xl" /><Text c="dimmed" size="sm">Artwork unavailable</Text></Stack></Center>;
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
      <header className="app-header">
        <Container size="md">
          <Group justify="space-between" py="md">
            <UnstyledButton onClick={() => { setSelectedId(null); setReview(false); }} aria-label="Go to home">
              <Text fw={700}>TI4 Smash or Pass</Text>
            </UnstyledButton>
            <Text size="sm" c="dimmed">Saved locally</Text>
          </Group>
        </Container>
      </header>

      <Container size="md" component="main" className="main-content" py="xl">
        {storageError && <Alert color="red" title="Local storage unavailable" mb="xl">{storageError}</Alert>}
        {!active ? (
          <Stack gap="xl">
            <div>
              <Title order={1}>Twilight Imperium: Smash or Pass</Title>
              <Text c="dimmed" mt="xs">Make your choices for each faction and review them later.</Text>
              <Button mt="md" leftSection={<IconPlus size={16} />} onClick={() => setCreating(true)} disabled={!!storageError}>Start a new session</Button>
            </div>
            <Divider />
            <section>
              <Group justify="space-between" mb="md">
                <Title order={2}>Your sessions</Title>
                {sessions.length > 0 && <Button variant="default" leftSection={<IconPlus size={16} />} onClick={() => setCreating(true)} disabled={!!storageError}>New session</Button>}
              </Group>
              {sessions.length === 0 ? (
                <Paper withBorder p="lg">
                  <Text fw={500}>No sessions yet</Text>
                  <Text size="sm" c="dimmed" mt="xs">Start a session to make your first choices.</Text>
                </Paper>
              ) : (
                <Stack gap="sm">{sessions.map((session) => {
                  const done = Object.keys(session.choices).length;
                  const isDone = done === session.queue.length;
                  return <Paper withBorder p="md" key={session.id}>
                    <Group justify="space-between" wrap="nowrap">
                      <UnstyledButton className="session-open" onClick={() => { setSelectedId(session.id); setReview(isDone); }}>
                        <Group gap="xs">
                          <Text fw={600}>{session.name}</Text>
                          <Badge variant="light" color={isDone ? 'teal' : 'blue'}>{isDone ? 'Completed' : 'In progress'}</Badge>
                        </Group>
                        <Text size="sm" c="dimmed" mt={4}>{new Date(session.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })} · {session.expansions.map((expansion) => expansionNames[expansion]).join(', ')}</Text>
                        <Text size="sm" c="dimmed" mt="xs">{done} / {session.queue.length} factions</Text>
                        <Progress value={done / session.queue.length * 100} size="sm" mt={4} />
                      </UnstyledButton>
                      <ActionIcon variant="subtle" color="gray" aria-label={`Delete ${session.name}`} onClick={() => setDeleteId(session.id)}><IconTrash size={18} /></ActionIcon>
                    </Group>
                  </Paper>;
                })}</Stack>
              )}
            </section>
          </Stack>
        ) : (
          <Stack gap="lg">
            <div>
              <Button variant="subtle" leftSection={<IconArrowLeft size={16} />} onClick={() => { setSelectedId(null); setReview(false); }}>All sessions</Button>
            </div>
            <Group justify="space-between" align="end">
              <div>
                <Title order={1}>{review || finished ? 'Your choices' : 'Make your choice'}</Title>
                <Text c="dimmed" mt="xs">{active.name} · {active.expansions.map((expansion) => expansionNames[expansion]).join(' + ')}</Text>
              </div>
              {!finished && <Button variant="default" onClick={() => setReview(!review)}>{review ? 'Back to choices' : 'Review choices'}</Button>}
            </Group>
            <div>
              <Group justify="space-between" mb="xs">
                <Text size="sm" fw={500}>Progress</Text>
                <Text size="sm" c="dimmed">{completed} / {active.queue.length} factions</Text>
              </Group>
              <Progress value={completed / active.queue.length * 100} size="sm" />
            </div>
            {review || finished ? (
              <Stack gap="md">
                <Group gap="md">
                  <Badge color="pink" variant="light" size="lg">{Object.values(active.choices).filter((choice) => choice === 'smash').length} smashed</Badge>
                  <Badge color="gray" variant="light" size="lg">{Object.values(active.choices).filter((choice) => choice === 'pass').length} passed</Badge>
                  <Badge color="blue" variant="light" size="lg">{active.queue.length - completed} remaining</Badge>
                </Group>
                {completed === 0 ? <Paper withBorder p="md"><Text c="dimmed">No choices yet.</Text></Paper> : (
                  <Stack gap="xs">{active.queue.filter((id) => active.choices[id]).map((id) => {
                    const faction = factionById[id];
                    const choice = active.choices[id];
                    return <Paper withBorder p="sm" key={id}>
                      <Group wrap="nowrap">
                        <FactionAvatar faction={faction} />
                        <div className="result-name"><Text fw={500}>{faction.name}</Text><Text size="sm" c="dimmed">{expansionNames[faction.expansion]}</Text></div>
                        <Badge color={choice === 'smash' ? 'pink' : 'gray'} variant="light">{choice}</Badge>
                        <ActionIcon component="a" href={wikiUrl(faction.name)} target="_blank" rel="noreferrer" variant="subtle" color="gray" aria-label={`Read about ${faction.name} on the wiki`}><IconExternalLink size={17} /></ActionIcon>
                      </Group>
                    </Paper>;
                  })}</Stack>
                )}
                <div>
                  {!finished ? <Button onClick={() => setReview(false)}>Continue session</Button> : <Button variant="default" onClick={() => { setSelectedId(null); setReview(false); }}>Back to sessions</Button>}
                </div>
              </Stack>
            ) : current && (
              <Stack align="center" gap="md">
                <Card withBorder padding="md" className={`faction-card${dragOffset !== null ? ' is-dragging' : ''}${pendingChoice ? ` is-${pendingChoice}` : ''}`} style={{ transform: `translateX(${dragOffset?.x ?? 0}px) rotate(${dragRotation(dragOffset?.x ?? 0)}deg) scale(${dragOffset ? 1.02 : 1})` }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={cancelPointer} onLostPointerCapture={cancelPointer}>
                  {dragOffset && <Badge className="drag-indicator" size="xl" variant={pendingChoice ? 'light' : 'filled'} color={pendingChoice === 'pass' ? 'red' : pendingChoice === 'smash' ? 'pink' : 'blue'} leftSection={pendingChoice === 'smash' ? <IconHeart size={18} fill="currentColor" /> : pendingChoice === 'pass' ? <IconX size={18} stroke={3} /> : undefined}>{pendingChoice ? `Release to ${pendingChoice}` : 'Drag left or right'}</Badge>}
                  <Card.Section><FactionArtwork key={current.id} faction={current} /></Card.Section>
                  <Text size="sm" c="dimmed" mt="md">{expansionNames[current.expansion]} · Faction {completed + 1} of {active.queue.length}</Text>
                  <Title order={2} mt="xs">{current.name}</Title>
                  <Anchor href={wikiUrl(current.name)} target="_blank" rel="noreferrer" size="sm" mt="xs">Read about this faction <IconExternalLink size={14} /></Anchor>
                  <Group grow mt="lg">
                    <Button variant="default" leftSection={<IconX size={18} />} onClick={() => choose('pass')} disabled={!!storageError}>Pass</Button>
                    <Button color="pink" leftSection={<IconHeart size={18} />} onClick={() => choose('smash')} disabled={!!storageError}>Smash</Button>
                  </Group>
                </Card>
                <Text size="sm" c="dimmed" ta="center">Drag left to pass or right to smash. You can also use <Kbd>←</Kbd> <Kbd>→</Kbd>.</Text>
              </Stack>
            )}
          </Stack>
        )}
      </Container>

      <footer className="app-footer">
        <Container size="md" py="md"><Text size="sm" c="dimmed">Unofficial fan project · Not affiliated with Fantasy Flight Games</Text></Container>
      </footer>

      <Modal opened={creating} onClose={() => setCreating(false)} title="Start a new session" centered>
        <Stack>
          <TextInput label="Session name" placeholder="e.g. Galactic game night" value={name} onChange={(event) => setName(event.currentTarget.value)} maxLength={60} />
          <div>
            <Text fw={500} size="sm" mb="xs">Choose your factions</Text>
            <Stack gap="sm">{(['base', 'pok', 'codex', 'edge'] as Expansion[]).map((expansion) => (
              <Checkbox key={expansion} label={expansionNames[expansion]} description={`${factions.filter((faction) => faction.expansion === expansion).length} factions${expansion === 'edge' ? ' + Council Keleres' : ''}`} checked={expansions.includes(expansion)} onChange={(event) => setExpansions(event.currentTarget.checked ? [...expansions, expansion] : expansions.filter((item) => item !== expansion))} />
            ))}</Stack>
            {expansions.length === 0 && <Text c="red" size="sm" mt="xs">Select at least one set to start.</Text>}
          </div>
          <Button fullWidth rightSection={<IconArrowRight size={16} />} onClick={startSession} disabled={expansions.length === 0 || !!storageError}>Begin session</Button>
        </Stack>
      </Modal>
      <Modal opened={deleteId !== null} onClose={() => setDeleteId(null)} title="Delete this session?" centered>
        <Text size="sm" mb="lg">This permanently removes the session and its choices from this browser.</Text>
        <Group justify="flex-end"><Button variant="default" onClick={() => setDeleteId(null)}>Cancel</Button><Button color="red" onClick={() => { if (persist(sessions.filter((session) => session.id !== deleteId))) setDeleteId(null); }}>Delete session</Button></Group>
      </Modal>
    </div>
  );
}

export default App;
