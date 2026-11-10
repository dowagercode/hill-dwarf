// 005-voice-lines.js: written by voice/make_voices.py. Which lines have a recorded clip in game/voice/,
// and the voice credits (each voice with the characters that speak with it).
const VOICE_LINES = new Set(["00118be3", "009cc4cc", "009ce748", "00ae217d", "011633e3", "011d1220", "017f2627", "01f65498", "022ad34f", "02be4963", "02ddde76", "02f3e531", "030a7a8b", "032a8575", "034479da", "03a00a47", "03ef9da9", "04c8ff97", "054a4cad", "05c736d0", "05d304a1", "06af810e", "081cd601", "08626b09", "087e14ab", "08bcb621", "08dcfcd8", "0941f71c", "0a78803a", "0a856385", "0abcecfe", "0b02c2e3", "0b512043", "0b5888a4", "0b6283d6", "0b6d4e7a", "0b80b2d9", "0bb95bbe", "0c57c735", "0c97720d", "0c9f0805", "0ca8daa7", "0ceaced9", "0d0a8603", "0e15325b", "0e556862", "0e80bbb6", "0ea02988", "0eb66705", "0ec16f0f", "0ecd8d38", "0edef364", "0f11aba8", "0f23207a", "0f268863", "0f5b2625", "0f632f4c", "0f7a2f60", "0f9e2590", "0fab9d69", "0ff6eee5", "1032fa55", "103698a8", "10793f10", "10cccee0", "110772b7", "1178cec0", "1231e63e", "126a1c5c", "1287eb16", "12ebc513", "1322a580", "13546efb", "13a48e80", "13b058e6", "13b8ae34", "13bcd228", "1401c78d", "14322d39", "145d6308", "151c35d1", "16236894", "16610aab", "168c0c63", "16aaf56b", "17154eb1", "18156341", "1844f0ad", "18a135e6", "18c13ca3", "18d6a11d", "18e09115", "19bae051", "19be2885", "19fba6d2", "1c266cbc", "1c747cf0", "1d2dbd78", "1d499335", "1e028711", "1e12b70b", "1e37e50a", "1eafc265", "1eeb68e8", "1f81fdc7", "1fb8c3ae", "1fbcaad0", "2006e56e", "20aa9cad", "20b93962", "215f6539", "216d4714", "21df884a", "221b35ba", "236b0e62", "23e8f5a6", "24484afb", "2568cafe", "25bf7ce4", "260e2e4c", "26409b14", "26490601", "26564541", "270ff783", "273b199a", "28897b89", "28a167e4", "28a49908", "28b7da2a", "298b89b6", "29ac841f", "2a8a6e08", "2a934c8f", "2ac31f4b", "2b602618", "2b7415c6", "2bf37faf", "2c2067d0", "2c2cc83a", "2cafabf1", "2dfd2525", "2e1c49f6", "2e4b2856", "2e4ff37d", "2e886e75", "2e8f7083", "2e9f2ce6", "2ecf5f1a", "2fe063e0", "2ff1b475", "2ff7639e", "303ba100", "30592720", "3068d7cd", "306d89c1", "308e9ccb", "30c42470", "3132081d", "318232ee", "31fa3983", "3209c204", "328b0d4b", "32947241", "329b43c5", "329e8d7c", "33378129", "3369942c", "33f6b1ea", "3466e8ab", "34b2c251", "34f53a54", "35b05bdd", "35bbe5fa", "35d0eb31", "35ed00ec", "3600f9f9", "360a2c4e", "360fa98d", "361f3471", "36203ab3", "3625d27d", "369e719b", "37d7dbb3", "37e3964c", "37f6001e", "381fd6d4", "389954b1", "3916569a", "393e8839", "395d9367", "39bf0574", "3a0f4e99", "3a56cd84", "3ac4bde9", "3ae2a876", "3b05a6d3", "3b0a02eb", "3b671742", "3bb1f9c8", "3bcb4c96", "3bd219ff", "3bec0776", "3c08d2b1", "3c1e266f", "3c4ec807", "3c5db38a", "3c9f9bbe", "3ca980f4", "3d15071b", "3d63dde0", "3d8748f4", "3d879ee7", "3d90eb1c", "3dccf7d6", "3f69eb2e", "3f6dfd3e", "3f7e6de4", "3f918036", "3f93e14f", "3f944fa7", "3f967ca7", "3fa517be", "3fb14abf", "3ffed7bc", "401dfbb2", "403868cf", "40456f95", "40609f07", "4112d9e8", "412adcc5", "415a1b0c", "4165f416", "419f45eb", "41c594b6", "41ef8609", "41f22db9", "421d4e85", "421ddb61", "42662fea", "428a71f7", "429670c8", "44a08b23", "4576c9cd", "458e31a1", "45bcbbfc", "45f1ebee", "46b86ad9", "46c0778b", "4797021d", "47983ac0", "47a098f9", "48628d8a", "48dc3c7c", "4a05be70", "4a067934", "4a5f2aff", "4a67ceb6", "4ad092b9", "4adf0c2b", "4b3fd3a3", "4bfdbc5d", "4c870a8d", "4c96ec07", "4cfb65d4", "4d1cb3b7", "4d6c4772", "4d85602e", "4d8f359f", "4e78dd6c", "4e91dd8f", "4eb0fbf8", "4f5746ac", "4f690007", "4fbd5771", "5027f40e", "514ad5f4", "51909761", "51a4753d", "51c8b5c5", "5224f150", "53c4a467", "53c5deff", "5497112e", "54a91f25", "54f2371c", "553aec73", "55908508", "559a543e", "55d824a5", "55e889bb", "55fe92f1", "56766710", "56779e78", "573f8e59", "574dc68d", "576fe2aa", "5798d930", "5798de69", "57f6c6ca", "58518d4b", "5852ccb0", "58cbaed6", "58e49b30", "59a6f518", "5a491176", "5b1b3337", "5b5d4380", "5bab526d", "5cd8669c", "5ce1a8dc", "5d005fab", "5d89e70f", "5db89e1c", "5e211d13", "5e403006", "5f206b63", "5f393d68", "5f6876d7", "5fdda3cd", "5ff33aaf", "600814bc", "6046e3d5", "615e5690", "634d5054", "63efaedb", "63f8f920", "6416f7aa", "641e8719", "642e3fb8", "64aaa600", "65065c6b", "65379e92", "653c0006", "65640ee2", "65696a33", "6623b04b", "662459a5", "662cbc85", "663fbbb7", "66488ccb", "669fd040", "66af6400", "674890ef", "678feae5", "67c18b87", "6872cf47", "6896b057", "68aa9728", "690ec7a4", "6a6e82bb", "6abe7987", "6b93ed17", "6bb32d6c", "6bbc62bc", "6c2da49d", "6ca90f52", "6d0cefc5", "6d0ef64a", "6d144711", "6d1cbfbd", "6d5b5521", "6dbdd7da", "6e3d7797", "6e7b4b12", "6e837c03", "6ee2495e", "6f12419f", "6f3add3f", "6f3bde80", "6fc90bbe", "70cae3ae", "70da50d7", "70de5186", "712a7f34", "7179c72a", "718ab6a1", "7223611c", "72393614", "724b5f7d", "7344e905", "7388eeae", "73ce84e4", "73de219d", "73ea24b2", "73fe761d", "7403ccbc", "743831eb", "744fba9b", "748e9a10", "74bb220b", "75463882", "75c42e3d", "76dd8118", "7702a8f2", "788d6067", "78ce3f6e", "78e67e13", "78fb22f7", "79121f42", "791c33aa", "797de76d", "7a7bda4b", "7aa7f627", "7ade9ab2", "7b85a935", "7b86bf85", "7bf64c2d", "7c046da7", "7c6bd1eb", "7c764c0d", "7cf96b72", "7daec056", "7de2a19c", "7de6b733", "7e758aee", "7eb640da", "7efe9cdd", "7efebec5", "7f129136", "7f687466", "7fc35974", "7fca896e", "8033f0ff", "804f6fbf", "805b078a", "808ae52f", "8098cef9", "81a020b7", "81ae0f4d", "8316ec68", "83636518", "83847224", "83adb175", "83b1a6dc", "83fecab3", "8420ec7b", "84224d16", "85400909", "857f1a9d", "858e4c8d", "85f5316a", "863c8cd3", "86bee627", "86cd38fd", "873a0fa5", "87759afe", "878b1966", "87ca56f5", "87d3a016", "87d74442", "87ea696b", "88268414", "88396b13", "88866330", "8a3e3c12", "8b50f836", "8b594c8b", "8bf6ff8c", "8c863035", "8c8a8008", "8d1e4811", "8d42be7a", "8d59816f", "8d615237", "8d97a845", "8dd071ab", "8ebec814", "8edbdde4", "8ef33f93", "8fe41e15", "90524bcb", "9083c999", "90cc0e2a", "913bdbfe", "9146f0ec", "915b075a", "92880153", "929c336a", "93021141", "93bc69c5", "93da4eb5", "948fd665", "94d184ed", "9528195c", "95760d2c", "9580f2c7", "95859320", "958fd7f8", "95bf8a81", "95c4752e", "961790ff", "96bb612c", "96ca08bd", "974b9879", "974c5bed", "975d6c32", "979f770d", "97d1f788", "9812601a", "9872a0bc", "98aff7ea", "98f4a966", "993ccfb3", "9985fd5e", "99df0d57", "9a13bbb9", "9a35d8f3", "9a4af505", "9a65a6b4", "9ab054f3", "9ad513b1", "9af50805", "9b01a407", "9b08607c", "9b165243", "9b2e3ec8", "9b9f94dd", "9c80dc58", "9c95bae4", "9cd811d0", "9d761cc4", "9d8cc107", "9da7a85e", "9e05d621", "9e18f7c0", "9e68cb18", "9ed84e24", "9f05325f", "9f1ab9d9", "9f59c39f", "9f764e5b", "9f9844fd", "a03f089f", "a03f9758", "a10b7e8d", "a1290bf6", "a1349b86", "a135b664", "a1374797", "a161d022", "a2134f8f", "a242805d", "a2aeb330", "a34760d6", "a362804c", "a3c19ee4", "a3ef2dad", "a47910e5", "a4796096", "a4a7ba81", "a53c7601", "a5431740", "a601b85c", "a606c7a7", "a60da9c2", "a675f1ac", "a68ff2bb", "a6925ef1", "a6b9f7e0", "a726b9f7", "a7403163", "a755f732", "a853e039", "a8aff00a", "a8e2b5ff", "a96863e0", "a96ed4ea", "a9ec2e69", "aa52cad4", "aa57d3e4", "aa7edc4f", "aaa599e4", "ac018874", "ac99f69a", "acf2833c", "ad51a7a9", "ad746f02", "adb0e172", "add4663d", "adfca1cd", "adfd03d2", "afb134ed", "afd1be5d", "afd68907", "afe1003d", "afff8ff5", "b024d44c", "b0480c83", "b04a07c6", "b0ad9334", "b0e38737", "b16bf44d", "b16dc531", "b1b9e2db", "b1f6812a", "b221b059", "b22a8a94", "b2396593", "b2a45155", "b2bdc60d", "b3adf586", "b3bcdd73", "b3dc0e37", "b3ed13b0", "b3f78dce", "b480f169", "b4abca19", "b4b21752", "b56b945a", "b606ba0b", "b64b867b", "b6689ee4", "b6c817c4", "b7fb9961", "b82ff5e0", "b8604351", "b89d33b0", "b8a2029a", "b91092ab", "b9152b85", "b9481f59", "b957b4fb", "b9c28bc9", "ba0ba538", "ba104783", "ba112368", "bab07fbe", "bacb1af0", "bbbd4e5f", "bbd60059", "bc477d95", "bcd67186", "bcfe97dc", "bd3b1604", "bdb6351e", "bdca9890", "be00f178", "be8719be", "bea83332", "bedda518", "beed3256", "bf1f0b67", "bf2f5be2", "bf3647a2", "bf9570e0", "bf95c692", "bfe8635f", "bff0ccb4", "bff73029", "c0610844", "c0719d1a", "c07963ec", "c1424419", "c157a5cd", "c15f132e", "c19b6662", "c1bff861", "c1f9f927", "c2810edf", "c290ec48", "c2a12c6e", "c2dbac8e", "c2ef2235", "c30dea5f", "c3534b1a", "c3d95908", "c459ce3d", "c4c4effc", "c5187d34", "c5377518", "c555b638", "c58e55dc", "c5da9458", "c61feae4", "c62ac432", "c630e306", "c6f5d19f", "c7769037", "c7fd990e", "c81a9211", "c8a51892", "c8e1d187", "c9491e86", "ca093f23", "ca4df1f1", "ca572cba", "caa0283c", "cb80255e", "ccb59c48", "ccd8d6bc", "cd39ff50", "cda5d5f2", "cdc8fb75", "cdf0e02d", "cdf159ff", "cee6087a", "cf462df1", "cf8721be", "cf9ce152", "d0098e35", "d0d42681", "d10f59b0", "d11e5eb7", "d15aa5a1", "d18b77fc", "d27704c8", "d27c5ef4", "d27f9069", "d3864108", "d431855f", "d443dd38", "d5047661", "d5275b72", "d541deb5", "d5bfb21f", "d60008ea", "d6420543", "d730f771", "d7621f7d", "d7a3d08e", "d811a26c", "d8d99ce6", "d8fa13c2", "d91910c1", "d94b9ac1", "d9600288", "d9ea83ee", "da15b417", "da4706ac", "da6ccffd", "daa3bf7b", "db33a0aa", "db4b6de0", "dbaba799", "dbc52a0b", "dbc620be", "dc63ffb0", "dc72da1d", "dd48770c", "ddf7e424", "ded8cbac", "dee56118", "df4985b0", "dfd291bb", "e0bb975d", "e0fe8188", "e11d013b", "e1463403", "e1a20c59", "e1d25a89", "e2acc6e8", "e324ee43", "e328205a", "e36606d4", "e38ebb4e", "e3ceb8e4", "e3f551d6", "e3f6738a", "e4947ed9", "e4aec7bc", "e58c1bb1", "e5d54fdf", "e5e2f9b2", "e61d6fb1", "e6472e48", "e66bbcbb", "e687e5c7", "e6906c7b", "e6afddbc", "e6c3a86b", "e6de0ddc", "e711d1ee", "e71968e2", "e75958d2", "e7d38c23", "e829faac", "e85def01", "e8a464e8", "e8ae16d8", "e8b51bc8", "e9336ba2", "e9475946", "e9d62978", "ea73c690", "ead42e79", "eb35eb2a", "eb580e22", "ebdc910c", "ebf7871d", "ec2208f3", "ec2c9ac9", "ec2f739d", "ec35d9c7", "eca17efa", "ecd0eb5d", "ed1cc593", "ed4650b4", "ee495e30", "ef39c28a", "ef3a21c7", "ef3fdf2c", "efc2f28d", "f0b77cd1", "f10534a1", "f11bc106", "f26341ec", "f27fcea5", "f292a73f", "f295c5c9", "f2b4b877", "f2fb1160", "f3b017cd", "f40976e9", "f40fae8f", "f4b48c4b", "f4b6f186", "f5996f1f", "f60c1496", "f68ff34a", "f79c53e8", "f7ebe28e", "f7f6663e", "f7f839a2", "f8084902", "f8691636", "f88218bd", "f90ef5bc", "f9526f41", "f986ee36", "f9a8801f", "f9da2612", "fa28d10c", "faecc7ab", "fbcbc411", "fc8255a5", "fc84eccc", "fc93f0a9", "fcab6e95", "fd81a839", "fe23f5df", "fe9816b8", "fee94f19", "ff86608a", "ff8d9a0f", "ffd224b9"]);
const VOICE_CREDITS = [
 {
  "voice": "Norman",
  "model": "en_US-norman-medium",
  "characters": [
   "Narrator",
   "Green King",
   "Master Thistlebone"
  ],
  "source": "Bryce Beattie, from public-domain LibriVox recordings",
  "license": "Public domain"
 },
 {
  "voice": "Northern English Male",
  "model": "en_GB-northern_english_male-medium",
  "characters": [
   "Dwarf",
   "Beetle"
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
   "Ice elf",
   "Turnip"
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
