// Project templates. Shared by the student page and the server (the server
// rebuilds the prompt from these, so "templates only" mode can't be bypassed).
// To add a template, copy one block, give it a new id, and keep ids stable.

export const TEMPLATES = [
  {
    id: 'quiz',
    name: 'Quiz game',
    level: 'Starter',
    blurb: 'Multiple-choice quiz with a score, feedback on each answer, and a results screen.',
    fields: [
      { id: 'topic', label: 'Topic', placeholder: 'Types of machine learning' },
      { id: 'count', label: 'How many questions?', placeholder: '8' },
      { id: 'style', label: 'Look and feel', placeholder: 'game show with bright colors' },
    ],
    build: f => `Build a multiple-choice quiz game about "${f.topic}" with ${f.count || 8} questions. ` +
      `Show one question at a time with 4 answer buttons. After each answer, show whether it was right and a one-sentence explanation. ` +
      `Keep a score and show a results screen at the end with a "Play again" button that shuffles the questions. ` +
      `Visual style: ${f.style || 'clean and friendly'}.`,
  },
  {
    id: 'flashcards',
    name: 'Flashcards',
    level: 'Starter',
    blurb: 'Flip cards to study terms, mark the ones you know, and review the rest.',
    fields: [
      { id: 'subject', label: 'What are you studying?', placeholder: 'AI vocabulary: algorithm, training data, bias, model...' },
      { id: 'count', label: 'How many cards?', placeholder: '12' },
    ],
    build: f => `Build a flashcard study app for: ${f.subject}. Create ${f.count || 12} cards with a term on the front and a short, accurate definition on the back. ` +
      `Click a card to flip it with an animation. Add "I know it" and "Still learning" buttons, a progress bar, and a "Review the ones I missed" mode.`,
  },
  {
    id: 'calculator',
    name: 'Calculator or converter',
    level: 'Starter',
    blurb: 'A tool that takes numbers in and gives a useful answer back.',
    fields: [
      { id: 'what', label: 'What does it calculate?', placeholder: 'how many hours of video a phone can store' },
      { id: 'inputs', label: 'What does the user type in?', placeholder: 'storage in GB, video quality (720p, 1080p, 4K)' },
    ],
    build: f => `Build a calculator app that figures out ${f.what}. The user enters: ${f.inputs}. ` +
      `Validate the inputs and show friendly error messages. Show the answer large and clear, and explain in one line how it was calculated. ` +
      `Include a "Try an example" button that fills in sample values.`,
  },
  {
    id: 'chatbot',
    name: 'Rule-based chatbot',
    level: 'Intermediate',
    blurb: 'A chatbot with a personality that answers with keyword rules, the way early chatbots like ELIZA worked.',
    fields: [
      { id: 'persona', label: 'Who is the chatbot?', placeholder: 'a pirate who gives study tips' },
      { id: 'knows', label: 'What topics can it answer?', placeholder: 'test prep, time management, sleep, focus' },
    ],
    build: f => `Build a rule-based chatbot (no AI service, no network) with this persona: ${f.persona}. ` +
      `It should recognize keywords about: ${f.knows}, and reply in character. Include a fallback reply when it doesn't understand, ` +
      `a chat window with message bubbles, and a "Show my rules" button that reveals the keyword-to-reply table so students can see how it works. ` +
      `Add a short note explaining how this differs from a large language model.`,
  },
  {
    id: 'adventure',
    name: 'Choose-your-path story',
    level: 'Starter',
    blurb: 'An interactive story where each choice leads somewhere different.',
    fields: [
      { id: 'setting', label: 'Setting', placeholder: 'a robot waking up in an empty space station' },
      { id: 'endings', label: 'How many endings?', placeholder: '3' },
    ],
    build: f => `Build an interactive choose-your-path story set in ${f.setting}. Each scene shows a short paragraph and 2 or 3 choice buttons. ` +
      `Include at least ${f.endings || 3} different endings, a "Start over" button, and a small map or list showing the path taken. Keep it school-appropriate.`,
  },
  {
    id: 'dashboard',
    name: 'Data dashboard',
    level: 'Intermediate',
    blurb: 'Enter or paste data and see it as charts and summary numbers.',
    fields: [
      { id: 'data', label: 'What data?', placeholder: 'minutes of screen time per day for a week' },
      { id: 'charts', label: 'Which charts?', placeholder: 'bar chart and the average' },
    ],
    build: f => `Build a data dashboard for ${f.data}. Start with realistic sample data in an editable table. ` +
      `Draw ${f.charts} using the HTML canvas (no chart libraries). Update the charts live when the table changes, and show the minimum, maximum and average.`,
  },
  {
    id: 'tracker',
    name: 'Tracker or to-do list',
    level: 'Starter',
    blurb: 'Track habits, tasks or goals with checkboxes and progress.',
    fields: [
      { id: 'track', label: 'What does it track?', placeholder: 'daily practice for the school play' },
      { id: 'extras', label: 'Extra features', placeholder: 'streak counter and a weekly view' },
    ],
    build: f => `Build a tracker app for ${f.track}. Users can add, check off, edit and delete items. Add: ${f.extras || 'a progress bar'}. ` +
      `Keep everything in memory (no saving to the browser) and include sample items so it isn't empty at the start.`,
  },
  {
    id: 'arcade',
    name: 'Simple arcade game',
    level: 'Intermediate',
    blurb: 'A small canvas game with keyboard controls, a score and a game-over screen.',
    fields: [
      { id: 'idea', label: 'Game idea', placeholder: 'catch falling data packets with a robot basket' },
      { id: 'controls', label: 'Controls', placeholder: 'arrow keys, plus on-screen buttons for touch screens' },
    ],
    build: f => `Build a simple arcade game on an HTML canvas: ${f.idea}. Controls: ${f.controls || 'arrow keys'}. ` +
      `Include a start screen, score, increasing difficulty, a game-over screen with "Play again", and draw all graphics with code (no image files).`,
  },
  {
    id: 'ai-demo',
    name: 'How AI works demo',
    level: 'Challenge',
    blurb: 'An interactive explainer that shows one AI idea in action.',
    fields: [
      { id: 'concept', label: 'Which AI idea?', placeholder: 'how a classifier learns a line between two groups of dots' },
      { id: 'audience', label: 'Who is it for?', placeholder: 'middle school students' },
    ],
    build: f => `Build an interactive demo that teaches ${f.audience || 'high school students'} this AI concept: ${f.concept}. ` +
      `Let the user click or drag to add data or change settings, and show the result update step by step. ` +
      `Include a short plain-language explanation beside the demo and a "Reset" button. Do the math in JavaScript; no libraries.`,
  },
];

export const FREE = { id: 'free', name: 'Start from my own idea', level: 'Open', blurb: 'Describe any app in your own words.', fields: [] };

export function findTemplate(id) {
  return id === 'free' ? FREE : TEMPLATES.find(t => t.id === id) || null;
}

// Builds the first prompt for a template. Field values are trimmed and capped.
export function renderTemplate(id, fields) {
  const t = TEMPLATES.find(x => x.id === id);
  if (!t) return '';
  const clean = {};
  for (const f of t.fields) {
    const v = String((fields && fields[f.id]) || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    clean[f.id] = v || f.placeholder;
  }
  return t.build(clean);
}
