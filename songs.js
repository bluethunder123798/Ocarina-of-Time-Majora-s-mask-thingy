const OCARINA_SONGS = [
  {
    id: "zeldas-lullaby",
    title: "Zelda's Lullaby",
    category: "Ocarina of Time",
    notes: [
      { key: "CL", dur: 0.55 }, { key: "CU", dur: 0.3 }, { key: "CR", dur: 0.75 },
      { key: "CL", dur: 0.55 }, { key: "CU", dur: 0.3 }, { key: "CR", dur: 0.85 }
    ]
  },
  {
    id: "eponas-song",
    title: "Epona's Song",
    category: "Ocarina of Time",
    notes: [
      { key: "CU", dur: 0.32 }, { key: "CL", dur: 0.32 }, { key: "CR", dur: 0.65 },
      { key: "CU", dur: 0.32 }, { key: "CL", dur: 0.32 }, { key: "CR", dur: 0.75 }
    ]
  },
  {
    id: "sarias-song",
    title: "Saria's Song",
    category: "Ocarina of Time",
    notes: [
      { key: "CD", dur: 0.25 }, { key: "CR", dur: 0.25 }, { key: "CL", dur: 0.45 },
      { key: "CD", dur: 0.25 }, { key: "CR", dur: 0.25 }, { key: "CL", dur: 0.55 }
    ]
  },
  {
    id: "suns-song",
    title: "Sun's Song",
    category: "Ocarina of Time",
    notes: [
      { key: "CR", dur: 0.24 }, { key: "CD", dur: 0.24 }, { key: "CU", dur: 0.55 },
      { key: "CR", dur: 0.24 }, { key: "CD", dur: 0.24 }, { key: "CU", dur: 0.65 }
    ]
  },
  {
    id: "song-of-time",
    title: "Song of Time",
    category: "Ocarina of Time",
    notes: [
      { key: "CR", dur: 0.45 }, { key: "A", dur: 0.75 }, { key: "CD", dur: 0.45 },
      { key: "CR", dur: 0.45 }, { key: "A", dur: 0.75 }, { key: "CD", dur: 0.65 }
    ]
  },
  {
    id: "song-of-storms",
    title: "Song of Storms",
    category: "Ocarina of Time",
    notes: [
      { key: "A", dur: 0.24 }, { key: "CD", dur: 0.24 }, { key: "CU", dur: 0.55 },
      { key: "A", dur: 0.24 }, { key: "CD", dur: 0.24 }, { key: "CU", dur: 0.65 }
    ]
  },
  {
    id: "minuet-of-forest",
    title: "Minuet of Forest",
    category: "Warp Songs",
    notes: [
      { key: "A", dur: 0.3 }, { key: "CU", dur: 0.3 }, { key: "CL", dur: 0.5 },
      { key: "CR", dur: 0.3 }, { key: "CL", dur: 0.3 }, { key: "CR", dur: 0.65 }
    ]
  },
  {
    id: "bolero-of-fire",
    title: "Bolero of Fire",
    category: "Warp Songs",
    notes: [
      { key: "CD", dur: 0.26 }, { key: "A", dur: 0.26 }, { key: "CD", dur: 0.26 }, { key: "A", dur: 0.26 },
      { key: "CR", dur: 0.26 }, { key: "CD", dur: 0.26 }, { key: "CR", dur: 0.26 }, { key: "CD", dur: 0.6 }
    ]
  },
  {
    id: "serenade-of-water",
    title: "Serenade of Water",
    category: "Warp Songs",
    notes: [
      { key: "A", dur: 0.42 }, { key: "CD", dur: 0.42 }, { key: "CR", dur: 0.42 },
      { key: "CR", dur: 0.42 }, { key: "CL", dur: 0.75 }
    ]
  },
  {
    id: "nocturne-of-shadow",
    title: "Nocturne of Shadow",
    category: "Warp Songs",
    notes: [
      { key: "CL", dur: 0.45 }, { key: "CR", dur: 0.45 }, { key: "CR", dur: 0.28 }, { key: "A", dur: 0.28 },
      { key: "CL", dur: 0.28 }, { key: "CR", dur: 0.28 }, { key: "CD", dur: 0.75 }
    ]
  },
  {
    id: "requiem-of-spirit",
    title: "Requiem of Spirit",
    category: "Warp Songs",
    notes: [
      { key: "A", dur: 0.5 }, { key: "CD", dur: 0.32 }, { key: "A", dur: 0.5 },
      { key: "CR", dur: 0.32 }, { key: "CD", dur: 0.32 }, { key: "A", dur: 0.8 }
    ]
  },
  {
    id: "prelude-of-light",
    title: "Prelude of Light",
    category: "Warp Songs",
    notes: [
      { key: "CU", dur: 0.28 }, { key: "CR", dur: 0.52 }, { key: "CU", dur: 0.28 },
      { key: "CR", dur: 0.28 }, { key: "CL", dur: 0.28 }, { key: "CU", dur: 0.75 }
    ]
  },
  {
    id: "song-of-healing",
    title: "Song of Healing",
    category: "Majora's Mask",
    notes: [
      { key: "CL", dur: 0.42 }, { key: "CR", dur: 0.42 }, { key: "CD", dur: 0.58 },
      { key: "CL", dur: 0.42 }, { key: "CR", dur: 0.42 }, { key: "CD", dur: 0.68 }
    ]
  },
  {
    id: "song-of-soaring",
    title: "Song of Soaring",
    category: "Majora's Mask",
    notes: [
      { key: "CD", dur: 0.26 }, { key: "CL", dur: 0.26 }, { key: "CU", dur: 0.52 },
      { key: "CD", dur: 0.26 }, { key: "CL", dur: 0.26 }, { key: "CU", dur: 0.62 }
    ]
  },
  {
    id: "oath-to-order",
    title: "Oath to Order",
    category: "Majora's Mask",
    notes: [
      { key: "CR", dur: 0.55 }, { key: "CD", dur: 0.35 }, { key: "A", dur: 0.35 },
      { key: "CD", dur: 0.35 }, { key: "CR", dur: 0.55 }, { key: "CU", dur: 0.8 }
    ]
  }
];
