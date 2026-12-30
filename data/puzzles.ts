export type QuestionSpec = {
  prompt: string;
  category: string;
  listId?: string;
  closed?: boolean;
  wikiHints?: string[];
  synonyms?: Record<string, string>;
};

export type DaySpec = {
  date: string;
  questions: [QuestionSpec, QuestionSpec, QuestionSpec, QuestionSpec];
};

export const PUZZLE_DAYS: DaySpec[] = [
  {
    date: "2026-12-17",
    questions: [
      {
        prompt: "Name a film that won the Academy Award for Best Picture.",
        category: "Best Picture winner",
        listId: "best_picture",
        closed: true,
        synonyms: { tdk: "not in list", eeaao: "Everything Everywhere All at Once" },
      },
      {
        prompt: "Name a U.S. state capital.",
        category: "U.S. state capital",
        listId: "us_capitals",
        closed: true,
      },
      {
        prompt: "Name a chemical element.",
        category: "chemical element",
        listId: "elements",
        closed: true,
      },
      {
        prompt: "Name a song recorded by the Beatles.",
        category: "Beatles song",
        listId: "beatles_songs",
        wikiHints: ["beatles song", "songs by the beatles"],
      },
    ],
  },
  {
    date: "2026-12-18",
    questions: [
      {
        prompt: "Name a country in Africa.",
        category: "African country",
        listId: "african_countries",
        closed: true,
      },
      {
        prompt: "Name a play by William Shakespeare.",
        category: "Shakespeare play",
        listId: "shakespeare",
        closed: true,
      },
      {
        prompt: "Name an NBA team.",
        category: "NBA team",
        listId: "nba_teams",
        closed: true,
      },
      {
        prompt: "Name a constellation.",
        category: "constellation",
        listId: "constellations",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-19",
    questions: [
      {
        prompt: "Name a U.S. state.",
        category: "U.S. state",
        listId: "us_states",
        closed: true,
      },
      {
        prompt: "Name a planet in the Solar System (not counting dwarf planets).",
        category: "planet",
        listId: "planets",
        closed: true,
      },
      {
        prompt: "Name an NFL team.",
        category: "NFL team",
        listId: "nfl_teams",
        closed: true,
      },
      {
        prompt: "Name a capital city of a European Union member state.",
        category: "EU capital",
        listId: "eu_capitals",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-20",
    questions: [
      {
        prompt: "Name a national capital city.",
        category: "national capital",
        listId: "world_capitals",
        wikiHints: ["capital", "capitals"],
      },
      {
        prompt: "Name a chemical element.",
        category: "chemical element",
        listId: "elements",
        closed: true,
      },
      {
        prompt: "Name a film that won the Academy Award for Best Picture.",
        category: "Best Picture winner",
        listId: "best_picture",
        closed: true,
      },
      {
        prompt: "Name a U.S. state capital.",
        category: "U.S. state capital",
        listId: "us_capitals",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-21",
    questions: [
      {
        prompt: "Name a country in Africa.",
        category: "African country",
        listId: "african_countries",
        closed: true,
      },
      {
        prompt: "Name an NBA team.",
        category: "NBA team",
        listId: "nba_teams",
        closed: true,
      },
      {
        prompt: "Name a song recorded by the Beatles.",
        category: "Beatles song",
        listId: "beatles_songs",
        wikiHints: ["beatles song", "songs by the beatles"],
      },
      {
        prompt: "Name a constellation.",
        category: "constellation",
        listId: "constellations",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-22",
    questions: [
      {
        prompt: "Name a play by William Shakespeare.",
        category: "Shakespeare play",
        listId: "shakespeare",
        closed: true,
      },
      {
        prompt: "Name an NFL team.",
        category: "NFL team",
        listId: "nfl_teams",
        closed: true,
      },
      {
        prompt: "Name a U.S. state.",
        category: "U.S. state",
        listId: "us_states",
        closed: true,
      },
      {
        prompt: "Name a planet in the Solar System (not counting dwarf planets).",
        category: "planet",
        listId: "planets",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-23",
    questions: [
      {
        prompt: "Name a capital city of a European Union member state.",
        category: "EU capital",
        listId: "eu_capitals",
        closed: true,
      },
      {
        prompt: "Name a film that won the Academy Award for Best Picture.",
        category: "Best Picture winner",
        listId: "best_picture",
        closed: true,
      },
      {
        prompt: "Name a chemical element.",
        category: "chemical element",
        listId: "elements",
        closed: true,
      },
      {
        prompt: "Name a national capital city.",
        category: "national capital",
        listId: "world_capitals",
        wikiHints: ["capital", "capitals"],
      },
    ],
  },
  {
    date: "2026-12-24",
    questions: [
      {
        prompt: "Name a U.S. state capital.",
        category: "U.S. state capital",
        listId: "us_capitals",
        closed: true,
      },
      {
        prompt: "Name a country in Africa.",
        category: "African country",
        listId: "african_countries",
        closed: true,
      },
      {
        prompt: "Name a song recorded by the Beatles.",
        category: "Beatles song",
        listId: "beatles_songs",
        wikiHints: ["beatles song", "songs by the beatles"],
      },
      {
        prompt: "Name an NBA team.",
        category: "NBA team",
        listId: "nba_teams",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-25",
    questions: [
      {
        prompt: "Name a play by William Shakespeare.",
        category: "Shakespeare play",
        listId: "shakespeare",
        closed: true,
      },
      {
        prompt: "Name a constellation.",
        category: "constellation",
        listId: "constellations",
        closed: true,
      },
      {
        prompt: "Name an NFL team.",
        category: "NFL team",
        listId: "nfl_teams",
        closed: true,
      },
      {
        prompt: "Name a U.S. state.",
        category: "U.S. state",
        listId: "us_states",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-26",
    questions: [
      {
        prompt: "Name a planet in the Solar System (not counting dwarf planets).",
        category: "planet",
        listId: "planets",
        closed: true,
      },
      {
        prompt: "Name a capital city of a European Union member state.",
        category: "EU capital",
        listId: "eu_capitals",
        closed: true,
      },
      {
        prompt: "Name a film that won the Academy Award for Best Picture.",
        category: "Best Picture winner",
        listId: "best_picture",
        closed: true,
      },
      {
        prompt: "Name a chemical element.",
        category: "chemical element",
        listId: "elements",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-27",
    questions: [
      {
        prompt: "Name a national capital city.",
        category: "national capital",
        listId: "world_capitals",
        wikiHints: ["capital", "capitals"],
      },
      {
        prompt: "Name a U.S. state capital.",
        category: "U.S. state capital",
        listId: "us_capitals",
        closed: true,
      },
      {
        prompt: "Name a country in Africa.",
        category: "African country",
        listId: "african_countries",
        closed: true,
      },
      {
        prompt: "Name a song recorded by the Beatles.",
        category: "Beatles song",
        listId: "beatles_songs",
        wikiHints: ["beatles song", "songs by the beatles"],
      },
    ],
  },
  {
    date: "2026-12-28",
    questions: [
      {
        prompt: "Name an NBA team.",
        category: "NBA team",
        listId: "nba_teams",
        closed: true,
      },
      {
        prompt: "Name a play by William Shakespeare.",
        category: "Shakespeare play",
        listId: "shakespeare",
        closed: true,
      },
      {
        prompt: "Name a constellation.",
        category: "constellation",
        listId: "constellations",
        closed: true,
      },
      {
        prompt: "Name an NFL team.",
        category: "NFL team",
        listId: "nfl_teams",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-29",
    questions: [
      {
        prompt: "Name a U.S. state.",
        category: "U.S. state",
        listId: "us_states",
        closed: true,
      },
      {
        prompt: "Name a planet in the Solar System (not counting dwarf planets).",
        category: "planet",
        listId: "planets",
        closed: true,
      },
      {
        prompt: "Name a capital city of a European Union member state.",
        category: "EU capital",
        listId: "eu_capitals",
        closed: true,
      },
      {
        prompt: "Name a film that won the Academy Award for Best Picture.",
        category: "Best Picture winner",
        listId: "best_picture",
        closed: true,
      },
    ],
  },
  {
    date: "2026-12-30",
    questions: [
      {
        prompt: "Name a chemical element.",
        category: "chemical element",
        listId: "elements",
        closed: true,
      },
      {
        prompt: "Name a U.S. state capital.",
        category: "U.S. state capital",
        listId: "us_capitals",
        closed: true,
      },
      {
        prompt: "Name a country in Africa.",
        category: "African country",
        listId: "african_countries",
        closed: true,
      },
      {
        prompt: "Name a song recorded by the Beatles.",
        category: "Beatles song",
        listId: "beatles_songs",
        wikiHints: ["beatles song", "songs by the beatles"],
        synonyms: { "hey jude": "Hey Jude" },
      },
    ],
  },
  {
    date: "2026-12-31",
    questions: [
      {
        prompt: "Name a national capital city.",
        category: "national capital",
        listId: "world_capitals",
        wikiHints: ["capital", "capitals"],
      },
      {
        prompt: "Name an NBA team.",
        category: "NBA team",
        listId: "nba_teams",
        closed: true,
      },
      {
        prompt: "Name a play by William Shakespeare.",
        category: "Shakespeare play",
        listId: "shakespeare",
        closed: true,
      },
      {
        prompt: "Name a constellation.",
        category: "constellation",
        listId: "constellations",
        closed: true,
      },
    ],
  },
  {
    date: "2027-01-01",
    questions: [
      {
        prompt: "Name an NFL team.",
        category: "NFL team",
        listId: "nfl_teams",
        closed: true,
      },
      {
        prompt: "Name a U.S. state.",
        category: "U.S. state",
        listId: "us_states",
        closed: true,
      },
      {
        prompt: "Name a film that won the Academy Award for Best Picture.",
        category: "Best Picture winner",
        listId: "best_picture",
        closed: true,
      },
      {
        prompt: "Name a chemical element.",
        category: "chemical element",
        listId: "elements",
        closed: true,
      },
    ],
  },
  {
    date: "2027-01-02",
    questions: [
      {
        prompt: "Name a U.S. state capital.",
        category: "U.S. state capital",
        listId: "us_capitals",
        closed: true,
      },
      {
        prompt: "Name a planet in the Solar System (not counting dwarf planets).",
        category: "planet",
        listId: "planets",
        closed: true,
      },
      {
        prompt: "Name a capital city of a European Union member state.",
        category: "EU capital",
        listId: "eu_capitals",
        closed: true,
      },
      {
        prompt: "Name a country in Africa.",
        category: "African country",
        listId: "african_countries",
        closed: true,
      },
    ],
  },
  {
    date: "2027-01-03",
    questions: [
      {
        prompt: "Name a song recorded by the Beatles.",
        category: "Beatles song",
        listId: "beatles_songs",
        wikiHints: ["beatles song", "songs by the beatles"],
      },
      {
        prompt: "Name a national capital city.",
        category: "national capital",
        listId: "world_capitals",
        wikiHints: ["capital", "capitals"],
      },
      {
        prompt: "Name an NBA team.",
        category: "NBA team",
        listId: "nba_teams",
        closed: true,
      },
      {
        prompt: "Name a play by William Shakespeare.",
        category: "Shakespeare play",
        listId: "shakespeare",
        closed: true,
      },
    ],
  },
  {
    date: "2027-01-04",
    questions: [
      {
        prompt: "Name a constellation.",
        category: "constellation",
        listId: "constellations",
        closed: true,
      },
      {
        prompt: "Name an NFL team.",
        category: "NFL team",
        listId: "nfl_teams",
        closed: true,
      },
      {
        prompt: "Name a U.S. state.",
        category: "U.S. state",
        listId: "us_states",
        closed: true,
      },
      {
        prompt: "Name a film that won the Academy Award for Best Picture.",
        category: "Best Picture winner",
        listId: "best_picture",
        closed: true,
      },
    ],
  },
  {
    date: "2027-01-05",
    questions: [
      {
        prompt: "Name a chemical element.",
        category: "chemical element",
        listId: "elements",
        closed: true,
      },
      {
        prompt: "Name a U.S. state capital.",
        category: "U.S. state capital",
        listId: "us_capitals",
        closed: true,
      },
      {
        prompt: "Name a capital city of a European Union member state.",
        category: "EU capital",
        listId: "eu_capitals",
        closed: true,
      },
      {
        prompt: "Name a country in Africa.",
        category: "African country",
        listId: "african_countries",
        closed: true,
      },
    ],
  },
  {
    date: "2027-01-06",
    questions: [
      {
        prompt: "Name a planet in the Solar System (not counting dwarf planets).",
        category: "planet",
        listId: "planets",
        closed: true,
      },
      {
        prompt: "Name a song recorded by the Beatles.",
        category: "Beatles song",
        listId: "beatles_songs",
        wikiHints: ["beatles song", "songs by the beatles"],
      },
      {
        prompt: "Name a national capital city.",
        category: "national capital",
        listId: "world_capitals",
        wikiHints: ["capital", "capitals"],
      },
      {
        prompt: "Name an NBA team.",
        category: "NBA team",
        listId: "nba_teams",
        closed: true,
      },
    ],
  },
];
