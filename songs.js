const BASE_NOTES = {
  A:  { label: "A",  name: "D4", freq: 293.66, staffPos: 0 },
  CD: { label: "C▼", name: "F4", freq: 349.23, staffPos: 2 },
  CR: { label: "C▶", name: "A4", freq: 440.00, staffPos: 4 },
  CL: { label: "C◀", name: "B4", freq: 493.88, staffPos: 5 },
  CU: { label: "C▲", name: "D5", freq: 587.33, staffPos: 7 },
  DD: { label: "D▼", name: "C3", freq: 130.81, staffPos: -3 },
  DR: { label: "D▶", name: "E3", freq: 164.81, staffPos: -2 },
  DL: { label: "D◀", name: "F3", freq: 174.61, staffPos: -1 },
  DU: { label: "D▲", name: "G3", freq: 196.00, staffPos: 0 },
  B:  { label: "B",  name: "D3", freq: 146.83, staffPos: -2 }
};

const SONGS = {
  zelda: [
    { title: "Zelda's Lullaby", seq: ["CL", "CU", "CR", "CL", "CU", "CR"] },
    { title: "Song of Storms", seq: ["A", "CD", "CU", "A", "CD", "CU"] },
    { title: "Song of Time", seq: ["CR", "A", "CD", "CR", "A", "CD"] },
    { title: "Saria's Song", seq: ["CD", "CR", "CL", "CD", "CR", "CL"] },
    { title: "Epona's Song", seq: ["CU", "CL", "CR", "CU", "CL", "CR"] },
    { title: "Song of Healing", seq: ["CL", "CR", "CD", "CL", "CR", "CD"] },
    { title: "Sonata of Awakening", seq: ["CU", "CL", "CU", "CL", "A", "CR", "A"] },
    { title: "Goron Lullaby", seq: ["A", "CR", "CL", "A", "CR", "CL", "CR", "A"] },
    { title: "New Wave Bossa Nova", seq: ["CL", "CU", "CL", "CR", "CD", "CL", "CR"] },
    { title: "Oath to Order", seq: ["CR", "CD", "A", "CD", "CR", "CU"] }
  ],
  meme: [
    { title: "Megalovania", seq: ["A", "A", "CU", "CR", "CD", "A", "CD", "CR"] },
    { title: "Never Gonna Give You Up", seq: ["A", "CD", "CR", "CD", "CL", "CL", "CR"] },
    { title: "Sandstorm", seq: ["CL", "CL", "CL", "CL", "CL", "CU", "CU", "CR"] },
    { title: "Coffin Dance", seq: ["CD", "CD", "CU", "CL", "CR", "CD", "CR", "CL"] },
    { title: "Wii Shop Channel", seq: ["CD", "CR", "CL", "CR", "CD", "A", "A", "A"] },
    { title: "Among Us Drip", seq: ["CD", "CR", "CL", "CU", "CL", "CR", "CD"] }
  ]
};

const ALL_SONGS = [...SONGS.zelda, ...SONGS.meme];
