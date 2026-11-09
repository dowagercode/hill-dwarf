// 005-voice-lines.js: written by voice/make_voices.py. Which lines have a recorded clip in game/voice/,
// and the voice credits (each voice with the characters that speak with it).
const VOICE_LINES = new Set(["00118be3", "009cc4cc", "02ddde76", "052fca13", "054a4cad", "05c736d0", "0941f71c", "0c57c735", "0f5b2625", "0f7a2f60", "103698a8", "13b8ae34", "16aaf56b", "1844f0ad", "18a135e6", "1a5929a8", "1c266cbc", "1e028711", "1e12b70b", "1f0cb8f2", "1fbcaad0", "2006e56e", "215f6539", "216d4714", "22219cb9", "26409b14", "28897b89", "329e8d7c", "33378129", "360a2c4e", "369e719b", "3aa8dc5a", "3b671742", "3d8748f4", "3f1d1719", "3f550282", "3fb14abf", "3ffed7bc", "4112d9e8", "41f9db1f", "4871a88d", "4a67ceb6", "54a7c333", "56766710", "58518d4b", "5852ccb0", "63f8f920", "641e8719", "64aaa600", "65379e92", "65640ee2", "662459a5", "662cbc85", "674890ef", "675afec5", "6872cf47", "6bb32d6c", "6d0cefc5", "6e965556", "6ee2495e", "7388eeae", "79121f42", "799bbdf3", "7a5b9f5f", "7bf64c2d", "7efebec5", "7f129136", "8098cef9", "83b1a6dc", "857f1a9d", "87ea696b", "88866330", "8bf6ff8c", "8d1e4811", "8edbdde4", "8fe41e15", "90cc0e2a", "913bdbfe", "9497c090", "96ca08bd", "993ccfb3", "9966b423", "9a65a6b4", "9ab5515b", "9d8cc107", "9da7a85e", "a080384b", "a1374797", "a5431740", "a96863e0", "aa52cad4", "aaa599e4", "ac5c3f6b", "afd68907", "afff8ff5", "b2396593", "b4b21752", "b89d33b0", "b9152b85", "bdb6351e", "bf9570e0", "c143b556", "c2810edf", "c2ef2235", "c3534b1a", "c610751b", "c61feae4", "c7769037", "c81a9211", "c850f8fb", "c8e1d187", "ca093f23", "ccd8d6bc", "cdf159ff", "d18b77fc", "d27c5ef4", "d431855f", "d5275b72", "d8fa13c2", "da6ccffd", "dbc620be", "dfc5c060", "e1d25a89", "e3f551d6", "e67d9dc8", "e827560f", "ec2208f3", "eff5788a", "f11bc106", "f295c5c9", "f5c50715", "f88218bd", "fc84eccc"]);
const VOICE_CREDITS = [
 {
  "voice": "Norman",
  "model": "en_US-norman-medium",
  "characters": [
   "Narrator",
   "Green King"
  ],
  "source": "Bryce Beattie, from public-domain LibriVox recordings",
  "license": "Public domain"
 },
 {
  "voice": "Northern English Male",
  "model": "en_GB-northern_english_male-medium",
  "characters": [
   "Dwarf"
  ],
  "source": "Crowdsourced UK and Ireland English Dialect speech data set (Google, OpenSLR 83)",
  "license": "CC BY-SA 4.0"
 },
 {
  "voice": "Cori",
  "model": "en_GB-cori-medium",
  "characters": [
   "Sir Wendeline",
   "Lost soul"
  ],
  "source": "Bryce Beattie, from public-domain LibriVox recordings",
  "license": "Public domain"
 },
 {
  "voice": "John",
  "model": "en_US-john-medium",
  "characters": [
   "Orrin",
   "Villager"
  ],
  "source": "Bryce Beattie, from public-domain LibriVox recordings",
  "license": "Public domain"
 },
 {
  "voice": "Joe",
  "model": "en_US-joe-medium",
  "characters": [
   "Old Moss",
   "Raccoon bandit"
  ],
  "source": "OHF-Voice voice datasets",
  "license": "CC0"
 },
 {
  "voice": "Southern English Female",
  "model": "en_GB-southern_english_female-low",
  "characters": [
   "Princess",
   "The bride"
  ],
  "source": "Crowdsourced UK and Ireland English Dialect speech data set (Google, OpenSLR 83)",
  "license": "CC BY-SA 4.0"
 }
];
