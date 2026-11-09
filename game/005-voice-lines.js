// 005-voice-lines.js: written by voice/make_voices.py. Which lines have a recorded clip in game/voice/,
// and the voice credits (each voice with the characters that speak with it).
const VOICE_LINES = new Set(["00118be3", "009cc4cc", "011633e3", "02ddde76", "03a00a47", "054a4cad", "05c736d0", "08dcfcd8", "0941f71c", "0b02c2e3", "0bb95bbe", "0c57c735", "0ea02988", "0f11aba8", "0f268863", "0f5b2625", "0f7a2f60", "0ff6eee5", "103698a8", "126a1c5c", "13b8ae34", "16aaf56b", "1844f0ad", "18a135e6", "18d6a11d", "1c266cbc", "1e028711", "1e12b70b", "1f0cb8f2", "1fb8c3ae", "1fbcaad0", "2006e56e", "215f6539", "216d4714", "221b35ba", "26409b14", "26564541", "28897b89", "2a934c8f", "2c2cc83a", "2ff1b475", "3068d7cd", "329e8d7c", "33378129", "35b05bdd", "360a2c4e", "360fa98d", "361f3471", "369e719b", "3a0f4e99", "3aa8dc5a", "3b671742", "3bb1f9c8", "3d8748f4", "3f1d1719", "3f93e14f", "3fb14abf", "3ffed7bc", "4112d9e8", "41c594b6", "41f22db9", "41f9db1f", "42662fea", "46c0778b", "4871a88d", "4a67ceb6", "4adf0c2b", "4bfdbc5d", "4f5746ac", "53c5deff", "56766710", "58518d4b", "5852ccb0", "5b1b3337", "5f393d68", "615e5690", "63f8f920", "641e8719", "64aaa600", "65379e92", "65640ee2", "662459a5", "662cbc85", "674890ef", "6872cf47", "6b93ed17", "6bb32d6c", "6d0cefc5", "6e965556", "6ee2495e", "7388eeae", "79121f42", "799bbdf3", "7a5b9f5f", "7aa7f627", "7bf64c2d", "7de6b733", "7e758aee", "7efebec5", "7f129136", "8098cef9", "83636518", "83b1a6dc", "83fecab3", "857f1a9d", "86cd38fd", "87ea696b", "88866330", "8bf6ff8c", "8d1e4811", "8d59816f", "8d615237", "8edbdde4", "8fe41e15", "90cc0e2a", "913bdbfe", "929c336a", "9497c090", "94d184ed", "9580f2c7", "96ca08bd", "993ccfb3", "9966b423", "9a65a6b4", "9ab5515b", "9af50805", "9c80dc58", "9cd811d0", "9d8cc107", "9da7a85e", "9e05d621", "a1374797", "a2134f8f", "a5431740", "a8aff00a", "a96863e0", "aa52cad4", "aaa599e4", "ac5c3f6b", "ad51a7a9", "adfca1cd", "afd68907", "afff8ff5", "b16dc531", "b1f6812a", "b2396593", "b3adf586", "b3dc0e37", "b3f78dce", "b4b21752", "b82ff5e0", "b8604351", "b89d33b0", "b9152b85", "b9481f59", "b9c28bc9", "bdb6351e", "bf1f0b67", "bf9570e0", "bff0ccb4", "c0610844", "c2810edf", "c2ef2235", "c30dea5f", "c3534b1a", "c5da9458", "c61feae4", "c7769037", "c81a9211", "c850f8fb", "c8e1d187", "ca093f23", "ccd8d6bc", "cdf159ff", "cf462df1", "d0098e35", "d18b77fc", "d27c5ef4", "d3864108", "d431855f", "d5275b72", "d6420543", "d8fa13c2", "d9ea83ee", "da6ccffd", "dbc620be", "dee56118", "e1a20c59", "e1d25a89", "e2acc6e8", "e38ebb4e", "e3f551d6", "e711d1ee", "e71968e2", "e8a464e8", "ea73c690", "ec2208f3", "ec35d9c7", "ef39c28a", "efc2f28d", "f11bc106", "f295c5c9", "f5c50715", "f7f839a2", "f88218bd", "fc8255a5", "fc84eccc", "ffd224b9"]);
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
