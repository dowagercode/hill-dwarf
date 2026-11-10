// 005-voice-lines.js: written by voice/make_voices.py. Which lines have a recorded clip in game/voice/,
// and the voice credits (each voice with the characters that speak with it).
const VOICE_LINES = new Set(["00118be3", "00625a2a", "009cc4cc", "009ce748", "00ae217d", "00b188ac", "011633e3", "011d1220", "0148f120", "015efd30", "017f2627", "01843a70", "01c82780", "01f65498", "021a06a9", "022ad34f", "024fc05c", "02be4963", "02ddde76", "02f3e531", "030a7a8b", "032a8575", "032bda85", "034479da", "035b6c30", "03907454", "03a00a47", "0449b1bd", "04c8ff97", "054a4cad", "05c736d0", "05d304a1", "05e23bdf", "06af810e", "07532723", "076f3acf", "07fc7bc8", "081cd601", "08bcb621", "08dcfcd8", "0941f71c", "09de8e6d", "0a2ea654", "0a63d0b7", "0a63d782", "0a78803a", "0a856385", "0b02c2e3", "0b1652d1", "0b512043", "0b5888a4", "0b6283d6", "0b6d4e7a", "0b80b2d9", "0bb95bbe", "0c0458ef", "0c0f17e4", "0c4a3684", "0c57c735", "0c97720d", "0c9f0805", "0ca8daa7", "0ccdc35d", "0ceaced9", "0d0a8603", "0d7ffc19", "0e15325b", "0e556862", "0e80bbb6", "0ea02988", "0eb66705", "0ec16f0f", "0ecd8d38", "0edef364", "0f11aba8", "0f227247", "0f268863", "0f5b2625", "0f632f4c", "0f7a2f60", "0f9e2590", "0fab9d69", "0ff6eee5", "1032fa55", "103698a8", "10793f10", "107f7bb8", "10bb6699", "10cbe438", "10cccee0", "110772b7", "112a45a3", "1178cec0", "1231e63e", "125aae82", "126a1c5c", "1287eb16", "128867d5", "12ebc513", "13169559", "1322a580", "13546efb", "13a48e80", "13b058e6", "13b8ae34", "13bcd228", "1401c78d", "14322d39", "145d6308", "14db5c29", "15052ba2", "151c35d1", "16236894", "163b13fa", "16610aab", "168c0c63", "16aaf56b", "16db8b42", "17154eb1", "17678f0b", "176acc9a", "18156341", "1844f0ad", "1879b82d", "18a135e6", "18c13ca3", "18d6a11d", "18d8e265", "18e09115", "1906453a", "1971c08f", "19bae051", "19be2885", "19fba6d2", "1ba1d22c", "1c08b8ab", "1c266cbc", "1c5eccfa", "1c747cf0", "1c920a4a", "1d2dbd78", "1d9f61e6", "1e028711", "1e12b70b", "1e37e50a", "1eafc265", "1ed740ac", "1eeb68e8", "1efbf2f4", "1f70b8a3", "1f81fdc7", "1fb8c3ae", "1fbcaad0", "2006e56e", "207a97b3", "20a77326", "20aa9cad", "20b93962", "215f6539", "216d4714", "21cdb846", "21df884a", "221b35ba", "236b0e62", "23cc310f", "23e8f5a6", "24484afb", "24e23a5a", "24f1dd8b", "2507fec4", "2562a0f1", "2568cafe", "25bf7ce4", "260e2e4c", "26409b14", "26490601", "26564541", "26c0379f", "26db81e5", "270ff783", "273b199a", "274b310e", "2775231b", "27c5ab32", "28897b89", "28a167e4", "28a49908", "28b7da2a", "29553f03", "298b89b6", "2a5c4939", "2a8a6e08", "2a934c8f", "2a9413be", "2a9c7dd8", "2ac31f4b", "2b602618", "2b7415c6", "2b7d2ecb", "2bb751c0", "2bf37faf", "2c2067d0", "2c2cc83a", "2c68bed8", "2cafabf1", "2cdb1695", "2d52fe68", "2d847e00", "2dfd2525", "2e4b2856", "2e4ff37d", "2e898b6a", "2e8f7083", "2e9f2ce6", "2eb55653", "2f162788", "2ff1b475", "2ff7639e", "303ba100", "30592720", "3068d7cd", "308e9ccb", "3095e56e", "30c42470", "3132081d", "317f44e6", "318232ee", "31fa3983", "3209c204", "328b0d4b", "32947241", "329b43c5", "329e8d7c", "33378129", "3369942c", "33d770e6", "3414108e", "34b2c251", "34f53a54", "355ffb40", "35d0eb31", "35ed00ec", "3600f9f9", "360a2c4e", "361f3471", "36203ab3", "3625d27d", "369e719b", "37d7dbb3", "37f6001e", "381fd6d4", "389954b1", "38c95133", "393e8839", "395a2c0f", "3a0381d4", "3a0f4e99", "3a10e468", "3a56cd84", "3ac4bde9", "3acc4d14", "3ae2a876", "3b05a6d3", "3b0a02eb", "3b671742", "3bc4d48e", "3bcb4c96", "3bd219ff", "3bec0776", "3c08d2b1", "3c1e266f", "3c4ec807", "3c5db38a", "3c9f9bbe", "3ca980f4", "3cad37da", "3cc0be8c", "3cc17356", "3ceaf231", "3d15071b", "3d63dde0", "3d8748f4", "3d90eb1c", "3dccf7d6", "3de19136", "3e4a48bb", "3e81d586", "3f69eb2e", "3f7e6de4", "3f918036", "3f93e14f", "3f944fa7", "3fa517be", "3fb14abf", "3fb27b2f", "3fd089f3", "3ffed7bc", "401dfbb2", "403868cf", "40456f95", "40609f07", "4096fb62", "4112d9e8", "412adcc5", "415a1b0c", "4165f416", "419f45eb", "41c594b6", "41ef8609", "41f22db9", "421d4e85", "421ddb61", "42662fea", "429670c8", "42ff9be4", "4396b56b", "44a08b23", "44cc8d14", "4576c9cd", "458e31a1", "459d59e2", "45bcbbfc", "45d9bc08", "45f1ebee", "4607fb1c", "46a17241", "46b86ad9", "46c0778b", "473a5dcc", "4797021d", "47983ac0", "47a098f9", "48628d8a", "48dc3c7c", "4948bbde", "494daa65", "4a057b7e", "4a05be70", "4a067934", "4a092654", "4a5f2aff", "4a67ceb6", "4a8fbacf", "4ad092b9", "4aeff18b", "4afe7c6c", "4b396335", "4bc3fbc5", "4bfdbc5d", "4c730a68", "4c870a8d", "4c96ec07", "4cfb65d4", "4d1cb3b7", "4d6c4772", "4d85602e", "4df3e76f", "4e5ad33d", "4e78dd6c", "4eb0fbf8", "4f690007", "4fad0eaf", "4fbd5771", "50426ee8", "507fe0b3", "514ad5f4", "51909761", "51a4753d", "51c8b5c5", "5224f150", "52b130c2", "533eade8", "53c4a467", "53c5deff", "5405e663", "546bc1fe", "5497112e", "54a91f25", "54d400b9", "54f2371c", "5575d017", "55908508", "559a543e", "55d824a5", "55e889bb", "55fe92f1", "5618a46e", "561b71bf", "565ef9ae", "56766710", "56779e78", "56782e41", "573f8e59", "574dc68d", "576fe2aa", "5798d930", "57a9aa75", "57f6c6ca", "58518d4b", "5852ccb0", "58c8bede", "58cbaed6", "58df449c", "58e49b30", "59241a05", "59a6f518", "5a491176", "5a941f5e", "5b1b3337", "5b495f89", "5b5d4380", "5bab526d", "5c069317", "5cd8669c", "5ce1a8dc", "5d005fab", "5e211d13", "5e403006", "5e5548f6", "5e7fd1aa", "5f206b63", "5f393d68", "5f6876d7", "5fdda3cd", "5ff33aaf", "600814bc", "6046e3d5", "60b102c1", "61166f97", "6116d04c", "615e5690", "619f3ef5", "62925960", "62bbde75", "6306c34e", "637b674c", "63db8668", "63efaedb", "63f8f920", "6416f7aa", "641e8719", "642e3fb8", "64aaa600", "64ce2d94", "65065c6b", "65379e92", "653c0006", "653cb4c5", "65640ee2", "65981094", "66022b8f", "66165f78", "6623b04b", "662459a5", "662cbc85", "663fbbb7", "66488ccb", "6668fbb3", "6676e6f3", "669fd040", "66af6400", "674890ef", "678feae5", "67c18b87", "6872cf47", "6896b057", "68aa9728", "690ec7a4", "69ab3bb4", "6a11182b", "6a6e82bb", "6abe7987", "6b355f37", "6b93ed17", "6ba8ee4f", "6bb32d6c", "6bbc62bc", "6c2da49d", "6c67dd09", "6ca90f52", "6d0cefc5", "6d0ef64a", "6d5b5521", "6dbdd7da", "6e2b4e97", "6e3d7797", "6e7b4b12", "6e837c03", "6ee2495e", "6f12419f", "6f3add3f", "6f3bde80", "6fc491df", "6fc90bbe", "702fe728", "70b4bfe9", "70cae3ae", "70da50d7", "712a7f34", "71306473", "7152c52c", "7163f4b4", "7179c72a", "718ab6a1", "7223611c", "72393614", "724b5f7d", "72ac56a9", "7344e905", "7353c537", "7388eeae", "73ce84e4", "73de219d", "73e2427b", "73ea24b2", "73fe761d", "7403ccbc", "7408b3e3", "743831eb", "744fba9b", "748e9a10", "74bb220b", "75165c59", "75358211", "75463882", "755292d3", "75c42e3d", "75f4bbdb", "769c1307", "76dd8118", "7702a8f2", "77111d16", "77399094", "777f0e9e", "779713cb", "788d6067", "78ce3f6e", "78dcaa39", "78e67e13", "78fb22f7", "79121f42", "791c33aa", "7a35f6a7", "7a7bda4b", "7aa7e2e5", "7aa7f627", "7aa86d29", "7ade9ab2", "7af9bc33", "7b81e7c2", "7b85a935", "7b86bf85", "7baffd6b", "7bf64c2d", "7c046da7", "7c5477a8", "7c6bd1eb", "7c764c0d", "7cf96b72", "7d216e9f", "7d43c13a", "7de6b733", "7e758aee", "7eb640da", "7eb7b4e6", "7efe9cdd", "7efebec5", "7f129136", "7f687466", "7f6bf480", "7f79c01d", "7f9922ac", "7fc35974", "7fca896e", "800c963f", "8033f0ff", "804f6fbf", "808ae52f", "8098cef9", "81083ab1", "815ed64c", "81a020b7", "81ae0f4d", "833a8707", "83636518", "8375637d", "8396746b", "83adb175", "83b1a6dc", "83fecab3", "8420ec7b", "84224d16", "85400909", "8548cc49", "855b61df", "857a09df", "857c1880", "857f1a9d", "85b1f1f2", "85d7f8ca", "863c8cd3", "869d7ebb", "86bee627", "86cd38fd", "8706e833", "873a0fa5", "876dea26", "87759afe", "878b1966", "87af27ac", "87ca56f5", "87d3a016", "87d74442", "87ea696b", "88268414", "88396b13", "88866330", "894e6354", "89859696", "89989877", "8a3e3c12", "8b0a78fd", "8b3bb574", "8b50f836", "8b594c8b", "8bf6ff8c", "8c863035", "8c8a8008", "8c8b1974", "8cc54467", "8cee10d9", "8cfe6aa5", "8d1e4811", "8d42be7a", "8d59816f", "8d615237", "8dd071ab", "8ebec814", "8ef33f93", "90524bcb", "9083c999", "90982978", "90cc0e2a", "91361b52", "913bdbfe", "9146f0ec", "915b075a", "91d57992", "92880153", "929c336a", "93021141", "9304c69a", "93bc69c5", "93da4eb5", "94535208", "948fd665", "94996afe", "949c77d2", "94d184ed", "94d81a02", "9528195c", "95760d2c", "9580f2c7", "95859320", "958fd7f8", "95bf8a81", "95c4752e", "96b6f0ea", "96bb612c", "96ca08bd", "96d9a296", "974b9879", "974c5bed", "975d6c32", "97712f08", "979f770d", "97d1f788", "97f6e15e", "9812601a", "9872a0bc", "98f4a966", "993ccfb3", "9985fd5e", "99df0d57", "9a13bbb9", "9a35d8f3", "9a4af505", "9a58985f", "9a65a6b4", "9a73e15b", "9ab054f3", "9ad513b1", "9af50805", "9b01a407", "9b165243", "9b2e3ec8", "9c30b08d", "9c6000d2", "9c80dc58", "9c95bae4", "9cbd93df", "9cd811d0", "9d761cc4", "9d8cc107", "9d98749c", "9da1f6cb", "9da7a85e", "9da8999f", "9e05d621", "9e18f7c0", "9e68cb18", "9ed84e24", "9f05325f", "9f1ab9d9", "9f451756", "9f59c39f", "9f764e5b", "9f9844fd", "9fffba25", "a03f089f", "a03f9758", "a0a49b5e", "a0a952bf", "a0ec6b44", "a0fcbdec", "a10b7e8d", "a112c3ea", "a1290bf6", "a134bb45", "a135b664", "a1374797", "a161d022", "a1c68054", "a2134f8f", "a242805d", "a2aeb330", "a34760d6", "a362804c", "a3746c58", "a3c19ee4", "a3ef2dad", "a436d1bf", "a47910e5", "a4796096", "a4ac4acc", "a53c7601", "a5431740", "a5b8f0b5", "a601b85c", "a606c7a7", "a60da9c2", "a67509cb", "a675f1ac", "a68ff2bb", "a6925ef1", "a6b9f7e0", "a6ff8797", "a726b9f7", "a7403163", "a755f732", "a853e039", "a8aff00a", "a8e2b5ff", "a904143c", "a96863e0", "a96ed4ea", "a96f2dfc", "a9ec2e69", "aa57d3e4", "aa7edc4f", "aaa599e4", "ab7ee676", "ac018874", "ac468390", "ac99f69a", "aca3a507", "acf2833c", "ad51a7a9", "ad746f02", "adb0e172", "adcb5f99", "add4663d", "adfca1cd", "adfd03d2", "ae197eb1", "aef5bf9e", "afa109dd", "afc6448a", "afd1be5d", "afd68907", "afe1003d", "afec09d6", "afff8ff5", "b024d44c", "b031dd45", "b0480c83", "b04a07c6", "b0e38737", "b16bf44d", "b16dc531", "b1f6812a", "b2066374", "b221b059", "b22a8a94", "b2396593", "b2a45155", "b2bdc60d", "b2dcdb54", "b3adf586", "b3bcdd73", "b3dc0e37", "b3f78dce", "b46600f3", "b480f169", "b4abca19", "b4b21752", "b54fc0dd", "b56b945a", "b64b867b", "b6689ee4", "b68e3870", "b6c817c4", "b6d46bba", "b760a5f8", "b7fb9961", "b82ff5e0", "b8396176", "b8604351", "b89d33b0", "b91092ab", "b9152b85", "b918d1ab", "b9481f59", "b957b4fb", "b990d02c", "b9c28bc9", "ba104783", "ba112368", "ba639e00", "baab4b4f", "bab07fbe", "bacb1af0", "baf5f038", "bba18315", "bbbd4e5f", "bbd60059", "bc477d95", "bc785284", "bcd67186", "bcfe97dc", "bd735040", "bd8a5889", "bdb6351e", "be00f178", "be8719be", "bea83332", "bedb7f7d", "bedda518", "beed3256", "bf023d74", "bf1f0b67", "bf2f5be2", "bf82dee6", "bf9570e0", "bf95c692", "bfe8635f", "bff0ccb4", "c0610844", "c0719d1a", "c07963ec", "c09e1519", "c1424419", "c15f132e", "c19b6662", "c1bff861", "c1f9f927", "c270f30d", "c2810edf", "c290ec48", "c2dbac8e", "c2ef2235", "c319c080", "c3439574", "c3534b1a", "c354d661", "c3d8e5fb", "c3d95908", "c459ce3d", "c4c4effc", "c5136cf5", "c5187d34", "c5377518", "c53cc901", "c53d09a5", "c555b638", "c58e55dc", "c5da9458", "c61feae4", "c62ac432", "c630e306", "c644d400", "c6f5d19f", "c6fcbfd6", "c7119ae4", "c7374623", "c7769037", "c7f2f55e", "c7fd990e", "c81a9211", "c8284997", "c8293951", "c8a51892", "c8da8417", "c8e1d187", "c93d9e0b", "c9491e86", "c9a1611e", "c9b09187", "ca093f23", "ca4df1f1", "ca572cba", "ca6104d2", "caa0283c", "caaf6447", "cb695d99", "ccb59c48", "ccd8d6bc", "cd23847d", "cd39ff50", "cd51161b", "cda5d5f2", "cdc8fb75", "cdf0e02d", "cdf159ff", "ce364b70", "cec7eeba", "cee6087a", "cf462df1", "cf8721be", "cf9ce152", "d0098e35", "d03d5726", "d0d42681", "d0e07bdb", "d10f59b0", "d11da6b2", "d11e5eb7", "d15aa5a1", "d1768c62", "d18b77fc", "d1c4d158", "d27704c8", "d27c5ef4", "d27f9069", "d2b2dc18", "d2f9567d", "d3864108", "d431855f", "d443dd38", "d4f24d8e", "d5047661", "d5242728", "d5275b72", "d5bfb21f", "d60008ea", "d6420543", "d730f771", "d7621f7d", "d7a3d08e", "d811a26c", "d870f094", "d8d99ce6", "d91910c1", "d9600288", "d970977f", "d9e87681", "d9ea83ee", "da15b417", "da4706ac", "da6ccffd", "da8100c1", "daa3bf7b", "db33a0aa", "db4b6de0", "dbc52a0b", "dbc620be", "dc63ffb0", "dc72da1d", "dc8c2b29", "dd0edc5a", "dd48770c", "dd87da59", "dd919b6e", "dd9be4ed", "ddf7e424", "de1945a5", "de6bed7e", "de6d7e1b", "ded8cbac", "dee56118", "df08d0cf", "df4985b0", "dfba7907", "dfd291bb", "e0bc3754", "e0ee41bd", "e0fe8188", "e11d013b", "e1463403", "e1a20c59", "e1d25a89", "e1ecc0b4", "e213329b", "e2acc6e8", "e30dccd6", "e324ee43", "e328205a", "e36606d4", "e38ebb4e", "e3ceb8e4", "e3f551d6", "e3f6738a", "e4947ed9", "e4aec7bc", "e5712008", "e582df54", "e5b2d3fd", "e5d54fdf", "e5e2f9b2", "e61d6fb1", "e6472e48", "e687e5c7", "e6906c7b", "e6afddbc", "e6c3a86b", "e6de0ddc", "e711d1ee", "e71968e2", "e75958d2", "e7d38c23", "e829faac", "e8a464e8", "e8ae16d8", "e8b51bc8", "e9336ba2", "e9475946", "e9525026", "e9cce7ca", "e9d4cb3c", "e9d62978", "ea73c690", "eabab5b3", "ead42e79", "eb17328b", "eb35eb2a", "eb580e22", "ebdc910c", "ebf7871d", "ec2208f3", "ec2c9ac9", "ec2f739d", "ec35d9c7", "ec7db3ac", "eca17efa", "ed1cc593", "ed4650b4", "ed7be411", "ed84e7f8", "edd50b7f", "ee3d0e89", "ee495e30", "ee99095d", "ef39c28a", "ef3a21c7", "ef3fdf2c", "efb44b69", "efc2f28d", "f0b77cd1", "f10534a1", "f11bc106", "f26341ec", "f27fcea5", "f292a73f", "f295c5c9", "f2abc022", "f2b4b877", "f2cb3943", "f2fb1160", "f3482ca7", "f351a60e", "f3b017cd", "f3ddd2c1", "f40976e9", "f40fae8f", "f4686b03", "f4a5a431", "f4b48c4b", "f4b6f186", "f51aa1b6", "f5996f1f", "f60c1496", "f60ec7a4", "f68ff34a", "f79c53e8", "f7bbcce3", "f7ebe28e", "f7f6663e", "f7f839a2", "f8084902", "f8691636", "f88218bd", "f8a4d149", "f8ccf588", "f8eee36c", "f9020b96", "f90ef5bc", "f9526f41", "f986ee36", "f9a8801f", "f9da2612", "fa28d10c", "fa3ac170", "fa59db91", "faecc7ab", "fb3d52ca", "fbcbc411", "fc84eccc", "fc93f0a9", "fcab6e95", "fcbdb932", "fcf3fb91", "fcf442c0", "fcf60beb", "fd749dda", "fd81a839", "fda3682a", "fdcf261f", "fdf949b0", "fe23f5df", "fe38b7ab", "fe90e5c8", "fe9816b8", "fee94f19", "ff0a362a", "ff4d2a21", "ff86608a", "ff8d9a0f", "ffd224b9", "ffe6eb5a"]);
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
   "Villager",
   "Frog"
  ],
  "source": "Bryce Beattie, from public-domain LibriVox recordings",
  "license": "Public domain"
 },
 {
  "voice": "Joe",
  "model": "en_US-joe-medium",
  "characters": [
   "Old Moss",
   "Raccoon bandit",
   "Satyr"
  ],
  "source": "OHF-Voice voice datasets",
  "license": "CC0"
 },
 {
  "voice": "Alba",
  "model": "en_GB-alba-medium",
  "characters": [
   "Ice elf",
   "Turnip",
   "Nymph"
  ],
  "source": "University of Edinburgh DataShare (datashare.ed.ac.uk/handle/10283/3270)",
  "license": "CC BY 4.0"
 },
 {
  "voice": "Southern English Female",
  "model": "en_GB-southern_english_female-low",
  "characters": [
   "Nevira",
   "The bride"
  ],
  "source": "Crowdsourced UK and Ireland English Dialect speech data set (Google, OpenSLR 83)",
  "license": "CC BY-SA 4.0"
 }
];
