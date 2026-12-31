import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  ActionIcon, Alert, Anchor, Avatar, Badge, Button, Card, Center, Checkbox, Container,
  Group, Kbd, Modal, Paper, Progress, SimpleGrid, Stack, Text, TextInput, Title, UnstyledButton,
  useComputedColorScheme, useMantineColorScheme,
} from '@mantine/core';
import {
  IconArrowLeft, IconArrowRight, IconExternalLink, IconHeart, IconMoon, IconPlus, IconSparkles, IconSun, IconThumbDown, IconTrash,
} from '@tabler/icons-react';
import { chooseFactionQuote } from './faction-quotes';
import { expansionNames, factionById, factions, type Expansion, type Faction } from './factions';
import { canPass, createSession, factionChoiceHistory, finalRoundComplete, loadSessions, nextFactionId, recordFinalChoice, recordInitialChoice, remainingFinalists, startFinalRound, STORAGE_KEY, type Choice, type Session } from './sessions';
import { dragChoice, dragRotation, dragTranslation } from './swipe';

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

function FactionQuote({ faction }: { faction: Faction }) {
  const [quote] = useState(() => chooseFactionQuote(faction.name));
  return <Text className="faction-quote" mt="sm">&ldquo;{quote}&rdquo;</Text>;
}

function ComplexityRating({ faction, size = 'sm' }: { faction: Faction; size?: 'sm' | 'md' }) {
  const stars = `${'★'.repeat(faction.complexity)}${'☆'.repeat(3 - faction.complexity)}`;
  return (
    <Text className="complexity-rating" size={size} c="dimmed" ta="center" aria-label={`Complexity: ${faction.complexity} out of 3 stars`}>
      <span aria-hidden="true" className="complexity-stars">{stars}</span>
      <span className="complexity-label"> Complexity</span>
    </Text>
  );
}

function ChoiceFeedback({ choice, duration }: { choice: Choice; duration: number }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  return (
    <div className={`choice-feedback is-${choice}`} style={{ animationDuration: `${duration}ms` }} role="status" aria-live="polite">
      <div className="choice-feedback-content">
        <span className="choice-feedback-icon" aria-hidden="true">
          {choice === 'smash' ? <IconHeart size={64} fill="currentColor" /> : <IconThumbDown size={64} stroke={2.5} />}
          {[0, 1, 2].map((index) => (
            <span key={index} className={`choice-feedback-spark choice-feedback-spark-${index}`}>
              {choice === 'smash' ? <IconHeart size={17} fill="currentColor" /> : <IconThumbDown size={17} stroke={2.5} />}
            </span>
          ))}
        </span>
        <span className="choice-feedback-label">{choice === 'smash' ? 'Smash' : 'Pass'}</span>
      </div>
    </div>
  );
}

function FactionSwipeCard({ faction, completed, total, canChoosePass, disabled, onChoose }: {
  faction: Faction;
  completed: number;
  total: number;
  canChoosePass: boolean;
  disabled: boolean;
  onChoose: (choice: Choice) => void;
}) {
  const pointerStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const latestOffset = useRef<{ x: number; y: number } | null>(null);
  const animationFrame = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pendingChoiceRef = useRef<Choice | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [pendingChoice, setPendingChoice] = useState<Choice | null>(null);

  useEffect(() => () => {
    if (animationFrame.current !== null) cancelAnimationFrame(animationFrame.current);
  }, []);

  function setCardTransform(x: number, dragging: boolean) {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = `translateX(${dragTranslation(x)}px) rotate(${dragRotation(x)}deg) scale(${dragging ? 1.02 : 1})`;
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled || pointerStart.current || !event.isPrimary || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest('a, button')) return;
    pointerStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    latestOffset.current = { x: 0, y: 0 };
    pendingChoiceRef.current = null;
    setPendingChoice(null);
    if (cardRef.current) cardRef.current.style.transition = 'none';
    setCardTransform(0, true);
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (pointerStart.current?.id !== event.pointerId) return;
    latestOffset.current = {
      x: event.clientX - pointerStart.current.x,
      y: event.clientY - pointerStart.current.y,
    };
    if (animationFrame.current !== null) return;
    animationFrame.current = requestAnimationFrame(() => {
      animationFrame.current = null;
      const offset = latestOffset.current;
      if (!offset) return;
      setCardTransform(offset.x, true);
      const verdict = dragChoice(offset.x, offset.y);
      const choice = verdict === 'pass' && !canChoosePass ? null : verdict;
      if (choice !== pendingChoiceRef.current) {
        pendingChoiceRef.current = choice;
        setPendingChoice(choice);
      }
    });
  }

  function stopDragging() {
    pointerStart.current = null;
    latestOffset.current = null;
    if (animationFrame.current !== null) {
      cancelAnimationFrame(animationFrame.current);
      animationFrame.current = null;
    }
    if (cardRef.current) cardRef.current.style.transition = 'transform 180ms ease-out';
    setCardTransform(0, false);
    pendingChoiceRef.current = null;
    setPendingChoice(null);
    setIsDragging(false);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!pointerStart.current || pointerStart.current.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.current.x;
    const dy = event.clientY - pointerStart.current.y;
    stopDragging();
    const choice = dragChoice(dx, dy);
    if (choice) onChoose(choice);
  }

  function cancelPointer(event: PointerEvent<HTMLDivElement>) {
    if (pointerStart.current?.id !== event.pointerId) return;
    stopDragging();
  }

  return (
    <div ref={cardRef} className={`faction-card${isDragging ? ' is-dragging' : ''}${pendingChoice ? ` is-${pendingChoice}` : ''}`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={cancelPointer} onLostPointerCapture={cancelPointer}>
      <Card withBorder padding="md" className="faction-card-content">
        <Card.Section><FactionArtwork faction={faction} /></Card.Section>
        <Text className="faction-category" mt="md">{expansionNames[faction.expansion]} · Faction {completed + 1} of {total}</Text>
        <Title order={2} mt="xs" className="faction-name">{faction.name}</Title>
        <ComplexityRating faction={faction} size="md" />
        <FactionQuote faction={faction} />
        <Anchor className="faction-link" href={faction.wikiUrl} target="_blank" rel="noreferrer" size="sm" mt="xs">Get to know them <IconExternalLink size={14} /></Anchor>
        <Group grow mt="lg">
          <Button variant="default" leftSection={<IconThumbDown size={18} />} onClick={() => onChoose('pass')} disabled={disabled || !canChoosePass}>Pass</Button>
          <Button color="green" leftSection={<IconHeart size={18} />} onClick={() => onChoose('smash')} disabled={disabled}>Smash</Button>
        </Group>
      </Card>
      {pendingChoice && (
        <div key={pendingChoice} className={`drag-indicator ${pendingChoice}`} role="img" aria-label={`Release to ${pendingChoice}`}>
          {pendingChoice === 'smash' ? <IconHeart size={28} fill="currentColor" aria-hidden="true" /> : <IconThumbDown size={28} stroke={2.5} aria-hidden="true" />}
          {[0, 1, 2].map((index) => (
            <span key={index} className={`drag-spark drag-spark-${index}`} aria-hidden="true">
              {pendingChoice === 'smash' ? <IconHeart size={16} fill="currentColor" /> : <IconThumbDown size={16} stroke={2.5} />}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function App() {
  const { toggleColorScheme } = useMantineColorScheme();
  const colorScheme = useComputedColorScheme('light');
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
  const [reviewFilter, setReviewFilter] = useState<Choice | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [expansions, setExpansions] = useState<Expansion[]>(['base']);
  const [choiceFeedback, setChoiceFeedback] = useState<{ choice: Choice; sequence: number } | null>(null);
  const feedbackSequence = useRef(0);
  const active = sessions.find((session) => session.id === selectedId);
  const initialCompleted = active ? Object.keys(active.choices).length : 0;
  const finished = !!active && initialCompleted === active.queue.length;
  const finalRound = !review ? active?.finalRound : undefined;
  const finalists = finalRound ? remainingFinalists(finalRound) : [];
  const victory = !!finalRound && finalRoundComplete(finalRound);
  const nextId = finalRound
    ? (!victory ? finalRound.queue.find((id) => !finalRound.choices[id]) : undefined)
    : active && nextFactionId(active);
  const current = nextId ? factionById[nextId] : undefined;
  const completed = finalRound ? Object.keys(finalRound.choices).length : initialCompleted;
  const total = finalRound ? finalRound.queue.length : active?.queue.length ?? 0;
  const showReview = review || (finished && !active?.finalRound);
  const smashCount = active ? Object.values(active.choices).filter((choice) => choice === 'smash').length : 0;
  const canChoosePass = finalRound ? canPass(finalRound.queue, finalRound.choices) : !active || canPass(active.queue, active.choices);
  const reviewed = active?.queue.map((id) => ({ id, history: factionChoiceHistory(active, id) })).filter(({ history }) => history.length > 0) ?? [];
  const reviewedItems = reviewed.filter(({ history }) => !reviewFilter || history[history.length - 1].choice === reviewFilter);
  const latestSmashes = reviewed.filter(({ history }) => history[history.length - 1].choice === 'smash').length;
  const latestPasses = reviewed.length - latestSmashes;
  const unreviewed = active?.finalRound && !finalRoundComplete(active.finalRound)
    ? active.finalRound.queue.length - Object.keys(active.finalRound.choices).length
    : (active?.queue.length ?? 0) - initialCompleted;
  const historyIncomplete = !!active?.finalRound && (
    (active.finalRound.history?.length ?? 0) !== active.finalRound.round - 2 ||
    (active.finalRound.queue.length > 3 && finalRoundComplete(active.finalRound) && active.finalRound.queue.some((id) => !active.finalRound?.choices[id]))
  );

  useEffect(() => {
    setReviewFilter(null);
  }, [selectedId, review]);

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
    if (choice === 'pass' && !canChoosePass) return;
    const saved = persist(sessions.map((session) => session.id === active.id
      ? (finalRound ? recordFinalChoice(session, choice) : recordInitialChoice(session, choice))
      : session));
    if (!saved) return;
    setChoiceFeedback({ choice, sequence: ++feedbackSequence.current });
  }

  function beginFinalRound() {
    if (!active || !finished || smashCount < 3 || active.finalRound) return;
    if (persist(sessions.map((session) => session.id === active.id ? startFinalRound(session) : session))) {
      setReview(false);
    }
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

  return (
    <div className="app-shell">
      <header className="app-header">
        <Container size="md">
          <Group justify="space-between" py="md">
            <UnstyledButton className="brand" onClick={() => { setSelectedId(null); setReview(false); }} aria-label="Twilight Bachelorette - go to home">
              <span className="brand-mark"><IconHeart size={20} stroke={1.7} /></span>
              <span className="brand-name">Twilight <strong>Bachelorette</strong><small>An unofficial TI4 experience</small></span>
            </UnstyledButton>
            <Group gap="sm" className="header-controls">
              <Text size="sm" c="dimmed" className="local-label">Saved on this device</Text>
              <Button variant="default" size="xs" onClick={toggleColorScheme} leftSection={colorScheme === 'dark' ? <IconSun size={16} /> : <IconMoon size={16} />}>
                {colorScheme === 'dark' ? 'Light mode' : 'Dark mode'}
              </Button>
            </Group>
          </Group>
        </Container>
      </header>

      {choiceFeedback && (
        <ChoiceFeedback key={choiceFeedback.sequence} choice={choiceFeedback.choice} duration={400} />
      )}

      <Container size="md" component="main" className="main-content" py="xl">
        {storageError && <Alert color="red" title="Local storage unavailable" mb="xl">{storageError}</Alert>}
        {!active ? (
          <Stack gap="xl">
            <section className="hero">
              <div className="hero-copy">
                <Text className="eyebrow"><span /> Desire meets diplomacy</Text>
                <Title order={1}>Twilight <em>Bachelorette.</em></Title>
                <Text className="hero-description">The galaxy is full of possibilities. Find your cosmic crushes, follow the chemistry, and decide who makes your final three.</Text>
                <Button className="romance-button" size="md" leftSection={<IconHeart size={18} />} rightSection={<IconArrowRight size={17} />} onClick={() => setCreating(true)} disabled={!!storageError}>Start a new session</Button>
                <Text className="hero-note"><IconSparkles size={15} /> No accounts. No judgment. Just attraction.</Text>
              </div>
              <div className="hero-art" aria-hidden="true">
                <div className="hero-orbit orbit-outer" /><div className="hero-orbit orbit-inner" />
                <span className="hero-star star-one">✦</span><span className="hero-star star-two">✧</span>
                <div className="planet"><div className="planet-inner"><IconHeart size={72} stroke={1.1} /></div></div>
                <span className="floating-label label-top">Cosmic chemistry</span>
                <span className="floating-label label-bottom"><IconHeart size={13} fill="currentColor" /> It's getting hot in here</span>
              </div>
            </section>
            <section className="sessions-section">
              <Group justify="space-between" mb="md">
                <div><Text className="eyebrow muted"><span /> Your little black book</Text><Title order={2} mt="xs">Your sessions</Title><Text size="sm" c="dimmed" mt={4}>Pick up where the sparks left off.</Text></div>
                {sessions.length > 0 && <Button variant="default" leftSection={<IconPlus size={16} />} onClick={() => setCreating(true)} disabled={!!storageError}>New session</Button>}
              </Group>
              {sessions.length === 0 ? (
                <Paper withBorder p="xl" className="empty-state">
                  <span className="empty-icon"><IconSparkles size={25} stroke={1.4} /></span>
                  <Title order={3}>A galaxy of potential crushes</Title>
                  <Text size="sm" c="dimmed" mt="xs">No sessions yet. It's time to meet your matches.</Text>
                  <Button variant="subtle" mt="sm" rightSection={<IconArrowRight size={16} />} onClick={() => setCreating(true)} disabled={!!storageError}>Start your first session</Button>
                </Paper>
              ) : (
                <Stack gap="sm">{sessions.map((session) => {
                  const done = Object.keys(session.choices).length;
                  const isDone = done === session.queue.length;
                  const finalInProgress = !!session.finalRound && !finalRoundComplete(session.finalRound);
                  const roundDone = session.finalRound ? Object.keys(session.finalRound.choices).length : 0;
                  const progressDone = finalInProgress ? roundDone : done;
                  const progressTotal = finalInProgress && session.finalRound ? session.finalRound.queue.length : session.queue.length;
                  return <Paper withBorder p="md" className="session-card" key={session.id}>
                    <Group justify="space-between" wrap="nowrap">
                      <UnstyledButton className="session-open" onClick={() => { setSelectedId(session.id); setReview(isDone && !session.finalRound); }}>
                        <Group gap="xs">
                          <Text fw={600}>{session.name}</Text>
                          <Badge variant="light" color={isDone && !finalInProgress ? 'teal' : 'blue'}>{finalInProgress ? 'Final rounds in progress' : isDone ? 'Completed' : 'In progress'}</Badge>
                        </Group>
                        <Text size="sm" c="dimmed" mt={4}>{new Date(session.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })} · {session.expansions.map((expansion) => expansionNames[expansion]).join(', ')}</Text>
                        <Text size="sm" c="dimmed" mt="xs">{finalInProgress && `Round ${session.finalRound?.round} · `}{progressDone} / {progressTotal} factions</Text>
                        <Progress value={progressDone / progressTotal * 100} color="pink" size="sm" mt={4} />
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
            <Group justify="space-between" align="end" className="game-heading">
              <div>
                <Text className="eyebrow"><span /> {victory ? 'The stars have aligned' : showReview ? 'The chemistry report' : 'Let the sparks fly'}</Text>
                <Title order={1}>{victory ? 'Your final three' : showReview ? 'Your choices' : 'Make your choice'}</Title>
                <Text c="dimmed" mt="xs">{active.name} · {active.expansions.map((expansion) => expansionNames[expansion]).join(' + ')}</Text>
                {finalRound && !victory && <Text c="dimmed" mt="xs">Round {finalRound.round} · {finalists.length} candidates remaining</Text>}
              </div>
              {!finished && <Button variant="default" onClick={() => setReview(!review)}>{review ? 'Back to choices' : 'Review choices'}</Button>}
              {active.finalRound && <Button variant="default" onClick={() => setReview(!review)}>{review ? (finalRoundComplete(active.finalRound) ? 'View winners' : 'Continue final rounds') : 'Review choices'}</Button>}
            </Group>
            {!victory && <div>
              <Group justify="space-between" mb="xs">
                <Text size="sm" fw={500}>Progress</Text>
                <Text size="sm" c="dimmed">{completed} / {total} factions</Text>
              </Group>
              <Progress value={completed / total * 100} color="pink" size="sm" />
            </div>}
            {victory ? (
              <Stack gap="md">
                <Text>Three cosmic crushes. One very lucky galaxy.</Text>
                <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                  {finalists.map((id) => {
                    const faction = factionById[id];
                    return <Card withBorder padding="md" className="winner-card" key={id}>
                      <Card.Section><FactionArtwork faction={faction} /></Card.Section>
                      <Text size="sm" c="dimmed" mt="md">{expansionNames[faction.expansion]}</Text>
                      <Title order={3} mt="xs">{faction.name}</Title>
                      <ComplexityRating faction={faction} size="md" />
                      <Anchor href={faction.wikiUrl} target="_blank" rel="noreferrer" size="sm" mt="xs">Read about this faction <IconExternalLink size={14} /></Anchor>
                    </Card>;
                  })}
                </SimpleGrid>
                <div><Button variant="default" onClick={() => { setSelectedId(null); setReview(false); }}>Back to sessions</Button></div>
              </Stack>
            ) : showReview ? (
              <Stack gap="md">
                <Group gap="md">
                  <Badge component="button" type="button" color="green" variant={reviewFilter === 'smash' ? 'filled' : 'light'} size="lg" className="review-filter" aria-pressed={reviewFilter === 'smash'} onClick={() => setReviewFilter(reviewFilter === 'smash' ? null : 'smash')}>{latestSmashes} smashed</Badge>
                  <Badge component="button" type="button" color="red" variant={reviewFilter === 'pass' ? 'filled' : 'light'} size="lg" className="review-filter" aria-pressed={reviewFilter === 'pass'} onClick={() => setReviewFilter(reviewFilter === 'pass' ? null : 'pass')}>{latestPasses} passed</Badge>
                  <Badge color="blue" variant="light" size="lg">{unreviewed} remaining</Badge>
                </Group>
                {historyIncomplete && <Text size="sm" c="dimmed">Some earlier round choices are unavailable for this older session.</Text>}
                {reviewedItems.length === 0 ? <Paper withBorder p="md"><Text c="dimmed">{initialCompleted === 0 ? 'No choices yet.' : `No ${reviewFilter === 'smash' ? 'smashed' : 'passed'} factions yet.`}</Text></Paper> : (
                  <Stack gap="xs">{reviewedItems.map(({ id, history }) => {
                    const faction = factionById[id];
                    return <Paper withBorder p="sm" key={id}>
                      <Group wrap="nowrap">
                        <FactionAvatar faction={faction} />
                        <div className="result-name">
                          <Text fw={500}>{faction.name}</Text>
                          <Text size="sm" c="dimmed">{expansionNames[faction.expansion]}</Text>
                          <Group gap="xs" mt="xs">{history.map(({ round, choice }) => (
                            <Badge key={round ?? 'unknown'} color={choice === 'smash' ? 'green' : 'red'} variant="light">
                              {round === null ? `Round unavailable: ${choice}` : `Round ${round}: ${choice}`}
                            </Badge>
                          ))}</Group>
                        </div>
                        <ActionIcon component="a" href={faction.wikiUrl} target="_blank" rel="noreferrer" variant="subtle" color="gray" aria-label={`Read about ${faction.name} on the wiki`}><IconExternalLink size={17} /></ActionIcon>
                      </Group>
                    </Paper>;
                  })}</Stack>
                )}
                {finished && !active.finalRound && smashCount < 3 && <Text size="sm" c="dimmed">At least three smashed factions are needed to select a final three.</Text>}
                <Group>
                  {!finished ? <Button onClick={() => setReview(false)}>Continue session</Button> : (
                    <>
                      {!active.finalRound && <Button onClick={beginFinalRound} disabled={smashCount < 3 || !!storageError}>Choose final three</Button>}
                      <Button variant="default" onClick={() => { setSelectedId(null); setReview(false); }}>Back to sessions</Button>
                    </>
                  )}
                </Group>
              </Stack>
            ) : current && (
              <Stack align="center" gap="md" className="play-area">
                <div className="side-hint left-hint" aria-hidden="true"><span><IconThumbDown size={20} /></span>Swipe left<strong>Pass</strong></div>
                <div className="side-hint right-hint" aria-hidden="true"><span><IconHeart size={20} /></span>Swipe right<strong>Smash</strong></div>
                <FactionSwipeCard
                  key={`${active.id}:${finalRound?.round ?? 1}:${current.id}`}
                  faction={current}
                  completed={completed}
                  total={total}
                  canChoosePass={canChoosePass}
                  disabled={!!storageError}
                  onChoose={choose}
                />
                <Text size="sm" c="dimmed" ta="center">Drag left to pass or right to smash. You can also use <Kbd>←</Kbd> <Kbd>→</Kbd>.</Text>
                {!canChoosePass && <Text size="sm" c="dimmed" ta="center">Smash is required to keep at least three factions in this round.</Text>}
              </Stack>
            )}
          </Stack>
        )}
      </Container>

      <footer className="app-footer">
        <Container size="md" py="md"><Group justify="space-between" gap="xs"><Text className="footer-brand">✦ Twilight Bachelorette</Text><Text size="xs" c="dimmed">Unofficial fan project · Not affiliated with Fantasy Flight Games</Text></Group></Container>
      </footer>

      <Modal opened={creating} onClose={() => setCreating(false)} title="Start a new session" centered>
        <Stack>
          <Text size="sm" c="dimmed">Set the mood, choose your factions, and see who catches your eye.</Text>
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
