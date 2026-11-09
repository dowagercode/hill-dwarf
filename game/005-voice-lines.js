// 005-voice-lines.js: written by voice/make_voices.py. Which lines have a recorded clip in game/voice/,
// and the voice credits (each voice with the characters that speak with it).
const VOICE_LINES = new Set(["00118be3", "009cc4cc", "011633e3", "01f65498", "022ad34f", "02be4963", "02ddde76", "03a00a47", "054a4cad", "05c736d0", "08dcfcd8", "0941f71c", "0b02c2e3", "0b512043", "0b6283d6", "0bb95bbe", "0c57c735", "0ceaced9", "0d0a8603", "0ea02988", "0ecd8d38", "0f11aba8", "0f268863", "0f5b2625", "0f7a2f60", "0ff6eee5", "103698a8", "10793f10", "126a1c5c", "12ebc513", "13b8ae34", "168c0c63", "16aaf56b", "1844f0ad", "18a135e6", "18c13ca3", "18d6a11d", "19fba6d2", "1c266cbc", "1e028711", "1e12b70b", "1f0cb8f2", "1f81fdc7", "1fb8c3ae", "1fbcaad0", "2006e56e", "215f6539", "216d4714", "221b35ba", "236b0e62", "26409b14", "26564541", "270ff783", "28897b89", "2a934c8f", "2c2cc83a", "2e4b2856", "2e8f7083", "2ff1b475", "30592720", "3068d7cd", "329b43c5", "329e8d7c", "331883b5", "33378129", "34b2c251", "35b05bdd", "360a2c4e", "360fa98d", "361f3471", "36203ab3", "369e719b", "393e8839", "3a0f4e99", "3a56cd84", "3aa8dc5a", "3ac4bde9", "3b0a02eb", "3b671742", "3bb1f9c8", "3bd219ff", "3d63dde0", "3d8748f4", "3dccf7d6", "3f1d1719", "3f7e6de4", "3f93e14f", "3fb14abf", "3ffed7bc", "4112d9e8", "41c594b6", "41f22db9", "41f9db1f", "42662fea", "458e31a1", "46c0778b", "4797021d", "4871a88d", "4a67ceb6", "4adf0c2b", "4bfdbc5d", "4c870a8d", "4f5746ac", "51a4753d", "5224f150", "53c5deff", "5497112e", "56766710", "56779e78", "573f8e59", "574dc68d", "576fe2aa", "58518d4b", "5852ccb0", "58e49b30", "59a6f518", "5a491176", "5b1b3337", "5cd8669c", "5f393d68", "5f6876d7", "615e5690", "63f8f920", "641e8719", "64aaa600", "65379e92", "65640ee2", "6623b04b", "662459a5", "662cbc85", "663fbbb7", "669fd040", "674890ef", "678feae5", "6872cf47", "6b93ed17", "6bb32d6c", "6d0cefc5", "6dbdd7da", "6e837c03", "6e965556", "6ee2495e", "6fc90bbe", "724b5f7d", "7388eeae", "75463882", "79121f42", "791c33aa", "799bbdf3", "7a5b9f5f", "7aa7f627", "7b85a935", "7b86bf85", "7bf64c2d", "7de6b733", "7e758aee", "7efebec5", "7f129136", "804f6fbf", "808ae52f", "8098cef9", "83636518", "83b1a6dc", "83fecab3", "857f1a9d", "86cd38fd", "873a0fa5", "87759afe", "87ea696b", "88866330", "8a3e3c12", "8b50f836", "8bf6ff8c", "8c8a8008", "8d1e4811", "8d59816f", "8d615237", "8edbdde4", "8fe41e15", "90cc0e2a", "913bdbfe", "9146f0ec", "915b075a", "929c336a", "93da4eb5", "9497c090", "94d184ed", "95760d2c", "9580f2c7", "95bf8a81", "96bb612c", "96ca08bd", "974b9879", "975d6c32", "98f4a966", "993ccfb3", "9966b423", "9a13bbb9", "9a65a6b4", "9ab5515b", "9af50805", "9b01a407", "9b165243", "9c80dc58", "9c95bae4", "9cd811d0", "9d761cc4", "9d8cc107", "9da7a85e", "9e05d621", "9e18f7c0", "9f05325f", "9f59c39f", "a03f9758", "a10b7e8d", "a1290bf6", "a1374797", "a161d022", "a2134f8f", "a242805d", "a34760d6", "a362804c", "a3c19ee4", "a5431740", "a6b9f7e0", "a8aff00a", "a96863e0", "a9ec2e69", "aa52cad4", "aaa599e4", "ac5c3f6b", "acf2833c", "ad51a7a9", "adfca1cd", "adfd03d2", "afd68907", "afff8ff5", "b0480c83", "b16dc531", "b1f6812a", "b2396593", "b2a45155", "b2bdc60d", "b3adf586", "b3dc0e37", "b3f78dce", "b4b21752", "b7fb9961", "b82ff5e0", "b8604351", "b89d33b0", "b91092ab", "b9152b85", "b9481f59", "b957b4fb", "b9c28bc9", "bab07fbe", "bbbd4e5f", "bdb6351e", "bedda518", "bf1f0b67", "bf9570e0", "bf95c692", "bff0ccb4", "c0610844", "c0719d1a", "c07963ec", "c1424419", "c19b6662", "c1bff861", "c1f9f927", "c2810edf", "c2ef2235", "c30dea5f", "c3534b1a", "c5377518", "c5da9458", "c61feae4", "c630e306", "c7769037", "c81a9211", "c850f8fb", "c8a51892", "c8e1d187", "ca093f23", "ca4df1f1", "ccd8d6bc", "cdf159ff", "cf462df1", "d0098e35", "d15aa5a1", "d18b77fc", "d27704c8", "d27c5ef4", "d3864108", "d431855f", "d5275b72", "d5bfb21f", "d6420543", "d7621f7d", "d8b72804", "d8fa13c2", "d91910c1", "d9ea83ee", "da6ccffd", "daa3bf7b", "dbc620be", "dee56118", "e11d013b", "e1a20c59", "e1d25a89", "e2acc6e8", "e38ebb4e", "e3ceb8e4", "e3f551d6", "e5d54fdf", "e6472e48", "e6906c7b", "e711d1ee", "e71968e2", "e75958d2", "e829faac", "e8a464e8", "e8b51bc8", "e9d62978", "ea73c690", "eb580e22", "ebf7871d", "ec2208f3", "ec35d9c7", "eca17efa", "ed1cc593", "ef39c28a", "efc2f28d", "f0b77cd1", "f11bc106", "f292a73f", "f295c5c9", "f4b6f186", "f79c53e8", "f7f839a2", "f8084902", "f88218bd", "faecc7ab", "fbcbc411", "fc8255a5", "fc84eccc", "ff8d9a0f", "ffd224b9"]);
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
  "voice": "Alba",
  "model": "en_GB-alba-medium",
  "characters": [
   "Ice elf"
  ],
  "source": "University of Edinburgh DataShare (datashare.ed.ac.uk/handle/10283/3270)",
  "license": "CC BY 4.0"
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
