import type { Messages } from './pt-BR';

/** Interface texts in English. Must cover every key of the Portuguese source. */
export const EN: Messages = {
  difficulty: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
  minutes: (seconds: number) => `${Math.round(seconds / 60)} min`,

  language: {
    label: 'Language',
  },

  links: {
    navLabel: 'Liceu links',
    rules: 'Rules',
    documentation: 'Documentation',
    newTab: '(opens in a new tab)',
  },

  window: {
    home: { title: 'Liceu - A little corner of the internet for curious minds', address: 'liceu://home' },
    challenge: { title: 'Liceu - You have mail', address: 'liceu://challenge' },
    setup: { title: 'Liceu - Directory', address: 'liceu://directory' },
    research: { title: 'Liceu - Exploring the web', address: 'liceu://research' },
    presentation: { title: 'Liceu - On air', address: 'liceu://presentation' },
    curiosity: { title: 'Liceu - Almanac', address: 'liceu://almanac' },
    final: { title: 'Liceu - End of the journey', address: 'liceu://end' },
  },

  footer: {
    madeFor: 'Made for curious people.',
    motto: 'Curiosity is a journey.',
  },

  home: {
    tagline: 'Research. Learn. Present.',
    description: 'A game to explore curious topics, learn on your own and share what you discovered.',
    start: 'Start',
    seal: 'Best viewed with curiosity',
    badges: ['No sign-up', 'No ads', 'No ranking', 'Two languages'],
  },

  setup: {
    back: 'Back',
    title: 'Choose the difficulty',
    subtitle: 'Each level brings a different challenge.',
    research: 'of research',
    presentation: 'of presentation',
    filtersTitle: 'Optional filters',
    filtersAll: 'All categories',
    filtersHint:
      'With nothing selected, the draw considers every category. Selecting a category includes all of its subcategories.',
    filtersClear: 'Clear filters',
    selectedFilters: (count: number) => (count === 1 ? '1 selected' : `${count} selected`),
    start: 'Start game',
    needsDifficulty: 'Choose a difficulty to start.',
    noEligibleTopics:
      'No topic is available for this difficulty with the selected filters. Change the difficulty or the filters.',
  },

  rules: {
    title: 'How to play',
    close: 'Close rules',
    steps: [
      'Choose the difficulty. If you like, narrow down the categories in the optional filters.',
      'A topic is drawn for you, with guidance on what to investigate.',
      'Research during the research time. Then present out loud what you learned during the presentation time.',
    ],
    timesCaption: 'Time for each stage',
    columns: { difficulty: 'Difficulty', research: 'Research', presentation: 'Presentation' },
    notes: [
      'The timer does not pause. You can end a stage early; when it reaches zero, the game moves on by itself.',
      'There is no score, ranking or evaluation: the goal is curiosity.',
    ],
  },

  timer: {
    remaining: (stage: string) => `Time left for ${stage}:`,
    finalMinute: 'Less than one minute left.',
  },

  topic: {
    classification: 'Topic classification',
    untranslated: 'This topic has not been translated yet and is shown in Portuguese.',
  },

  research: {
    stage: 'research',
    hint: 'Feel free to research in other tabs: the timer keeps running.',
    end: 'End research',
    documentTitle: (clock: string) => `${clock} · Research · Liceu`,
  },

  notes: {
    title: 'Notes',
    label: 'Your notes for the presentation',
    placeholder: 'Jot down ideas, keywords and the order of what you will say…',
    ephemeral: 'Notes disappear when the game ends and are never saved.',
    characters: (count: number) => (count === 1 ? '1 character' : `${count} characters`),
    copy: 'Copy notes',
    copied: 'Notes copied.',
    copyFailed: 'Could not copy. Select the text and copy it manually.',
  },

  audience: {
    enter: 'Audience mode',
    exit: 'Exit audience mode',
    hint: 'Press Esc to exit. The timer keeps running as before.',
    researchTitle: 'Research in progress',
    presentationTitle: 'Presentation in progress',
  },

  researchDone: {
    title: 'Research complete!',
    message: 'Now it is time to organize your ideas and prepare your presentation.',
    presentationLength: 'Presentation length:',
    continue: 'Continue',
  },

  presentation: {
    stage: 'presentation',
    title: 'Present what you discovered!',
    message: 'Share your ideas about the topic out loud.',
    topicLabel: 'Topic',
    end: 'End presentation',
    documentTitle: (clock: string) => `${clock} · Presentation · Liceu`,
  },

  presentationDone: {
    title: 'Presentation finished!',
    message: 'You did a great job exploring the topic.',
    conclude: 'Finish',
  },

  curiosity: {
    title: 'Did you know?',
    topicLabel: 'Topic',
    source: 'Source:',
    continue: 'Continue',
  },

  challenge: {
    title: 'You have been challenged!',
    message: 'Someone has challenged you to research and present this topic on Liceu:',
    durations: (research: string, presentation: string) => `${research} of research and ${presentation} of presentation`,
    accept: 'Accept challenge',
    decline: 'Draw a topic instead',
  },

  share: {
    button: 'Challenge someone',
    title: 'A Liceu challenge',
    text: (topic: string, duration: string) => `I researched “${topic}” in ${duration} on Liceu. Up for the challenge?`,
    copied: 'Challenge link copied. Just paste it into the conversation.',
    shared: 'Challenge shared.',
    manual: 'Copy the challenge link:',
  },

  final: {
    title: 'Congratulations!',
    message: 'You have completed your Liceu game.',
    closing: 'Learning more is always a good idea.',
    playAgain: 'Play again',
    home: 'Back to home',
  },
};
