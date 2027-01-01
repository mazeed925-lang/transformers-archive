// Original summaries and illustration palettes for this independent fan archive.
const FACTIONS = {
  Autobots: { color:'#53c9f5', code:'AUTO', title:'The defenders', description:'A diverse group of Cybertronians often united by the belief that freedom belongs to everyone.' },
  Decepticons: { color:'#b58cff', code:'DECP', title:'The power seekers', description:'A faction most often led by Megatron, with members who pursue power through very different ambitions.' },
  Maximals: { color:'#f4b866', code:'MAXI', title:'The explorers', description:'A later generation of Cybertronians associated with exploration and the Beast Wars era.' },
  Predacons: { color:'#fb7689', code:'PRED', title:'The rivals', description:'A name used for several groups across continuities, including the Beast Wars faction led by a later Megatron.' }
};
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const entries = [
  ['Optimus Prime','Autobots','Leader','Truck','A steady, compassionate leader who puts the freedom of others first.','His calm voice and sense of responsibility make him a symbol of Autobot resolve.',['G1','Animated','Prime','Live action'],'prime',['#e94137','#285fba','#a9b9ca','#ffbd57']],
  ['Bumblebee','Autobots','Scout','Car','An energetic scout with a big heart and a close connection to humanity.','Across many stories, his courage and resourcefulness help him earn the trust of his teammates.',['G1','Prime','Live action','EarthSpark'],'bee',['#f3c33c','#252d3a','#a6b8c5','#69ddff']],
  ['Arcee','Autobots','Scout','Motorcycle','A quick-thinking Autobot known for sharp wit and fierce loyalty.','Her design changes considerably between continuities, from her classic pink look to the blue motorcycle form in Prime.',['G1','Prime','EarthSpark'],'crest',['#ef5d9b','#e4e8ef','#8c9daf','#77dcff']],
  ['Jazz','Autobots','Special operations','Car','A stylish, upbeat Autobot who enjoys Earth culture, especially music.','Jazz brings improvisation and charisma to the team.',['G1','Live action'],'visor',['#e2e5eb','#34496b','#9faebb','#75dcff']],
  ['Ratchet','Autobots','Medical specialist','Ambulance','A dedicated medical specialist with a practical attitude and a dry sense of humor.','Ratchet often acts as the team’s voice of medical experience.',['G1','Animated','Prime','Live action'],'medic',['#e9e8df','#d7463f','#95a7b8','#73dfff']],
  ['Wheeljack','Autobots','Inventor','Car','A curious inventor who enjoys experiments and unusual ideas.','His distinctive head fins are a recognizable feature in many animated appearances.',['G1','Prime','EarthSpark'],'fins',['#e3e9e7','#4c996e','#98a9b7','#ffb95c']],
  ['Ironhide','Autobots','Veteran','Van','A gruff, dependable veteran with a protective streak.','Ironhide is often portrayed as one of Optimus’s most trusted teammates.',['G1','Live action'],'heavy',['#a83f39','#483039','#8a9aaa','#ffbf59']],
  ['Grimlock','Autobots','Dinobot leader','Tyrannosaurus','The proud leader of the Dinobots, famous for his enormous dinosaur form.','Grimlock’s personality and speaking style vary widely between stories.',['G1','Animated','Live action'],'dino',['#596575','#b84937','#c1c5c7','#e9b54e']],
  ['Ultra Magnus','Autobots','Commander','Armored truck','A disciplined commander who values order and responsibility.','His blue, red and white color scheme is a familiar part of his many designs.',['G1','Animated','Prime'],'command',['#e5e9f0','#3975c1','#9aaac0','#ff6553']],
  ['Elita-1','Autobots','Commander','Car','A determined Autobot leader with a strong independent spirit.','Elita-1 has appeared in stories set on Cybertron as well as in adventures on Earth.',['G1','War for Cybertron','Transformers One','EarthSpark'],'crest',['#d84f8d','#873d71','#c1aabd','#ffb95c']],
  ['Hot Rod','Autobots','Young hero','Sports car','An impulsive young Autobot eager to prove himself.','In the 1986 animated film, Hot Rod becomes the bearer of the Matrix and takes the name Rodimus Prime.',['G1'],'fins',['#da4639','#773e9e','#a2aabd','#ffad41']],
  ['Jetfire','Autobots','Explorer','Aircraft','A thoughtful flyer whose allegiances and origins vary by continuity.','Some stories give Jetfire a background with the Decepticons before he joins the Autobots.',['G1','Animated','War for Cybertron'],'wing',['#e8e7df','#c94941','#8297aa','#77d9ff']],
  ['Megatron','Decepticons','Leader','Cybertronian craft','A commanding figure whose pursuit of power puts him at odds with the Autobots.','His origins range from military leader to former gladiator depending on the continuity.',['G1','Animated','Prime','Live action','Transformers One'],'tyrant',['#9ca8b8','#525d73','#c2ccd7','#ff514b']],
  ['Starscream','Decepticons','Air commander','Jet','A brilliant but ambitious flyer who constantly questions Megatron’s leadership.','Starscream’s desire to lead is a defining thread in many stories.',['G1','Animated','Prime','Live action'],'wing',['#d9e1e9','#b94d49','#8799b1','#ff5254']],
  ['Soundwave','Decepticons','Communications specialist','Cybertronian device','A reserved communications specialist known for loyalty and a distinctive presence.','In the original animated series, Soundwave is closely associated with cassette-sized companions.',['G1','Prime','EarthSpark','War for Cybertron'],'visor',['#435eae','#344170','#a8b2c6','#ef465b']],
  ['Shockwave','Decepticons','Scientist','Cybertronian craft','A coldly logical scientist who often places calculations above emotion.','His single glowing eye is a defining visual feature across many interpretations.',['G1','Prime','Live action','War for Cybertron'],'cyclops',['#7847ab','#503569','#9e8eb4','#ffb343']],
  ['Barricade','Decepticons','Enforcer','Police car','A stern Decepticon frequently associated with a police vehicle disguise.','Barricade’s best-known modern appearances include the live-action films.',['Live action','War for Cybertron'],'visor',['#252d3a','#e0e2e5','#768398','#ff5260']],
  ['Blackout','Decepticons','Heavy specialist','Helicopter','An imposing Decepticon flyer remembered for his role in the first live-action film.','His alternate form is based on a military helicopter in the 2007 film.',['Live action'],'heavy',['#566b73','#3b4856','#a0adb8','#fa575a']],
  ['Thundercracker','Decepticons','Flyer','Jet','A Seeker whose personality ranges from loyal soldier to independent thinker.','Some stories explore Thundercracker’s changing feelings about the Decepticon cause.',['G1','War for Cybertron'],'wing',['#4274bd','#2d436e','#a1b0c6','#ff5a56']],
  ['Skywarp','Decepticons','Flyer','Jet','A mischievous Seeker with a dark color scheme and a taste for pranks.','Skywarp is often portrayed with an unusual ability to teleport.',['G1','War for Cybertron'],'wing',['#453958','#783d91','#9e9caf','#ff5c68']],
  ['Blitzwing','Decepticons','Triple Changer','Jet and tank','An unpredictable Decepticon whose personality varies between versions.','The Animated version famously switches between three distinct faces.',['G1','Animated','Bumblebee'],'heavy',['#c49b55','#774ca1','#a5a5b7','#ff575c']],
  ['Soundblaster','Decepticons','Communications specialist','Cybertronian device','A dark-colored counterpart to Soundwave in several Transformers stories.','His origin and relationship to Soundwave depend on the continuity.',['G1','War for Cybertron'],'visor',['#343a48','#6b427e','#9aa5b6','#ff5364']],
  ['Optimus Primal','Maximals','Explorer leader','Gorilla','A thoughtful Maximal leader who guides his team through unfamiliar worlds.','Optimus Primal is a distinct character with a name inspired by Optimus Prime.',['Beast Wars','Rise of the Beasts'],'beast',['#475772','#364673','#a3abb9','#ff5758']],
  ['Cheetor','Maximals','Scout','Cheetah','A fast, enthusiastic young Maximal who often acts on instinct.','Cheetor matures considerably over the course of Beast Wars and Beast Machines.',['Beast Wars','Rise of the Beasts'],'beast',['#e9b93e','#34313d','#9e9ba5','#72dfff']],
  ['Rhinox','Maximals','Engineer','Rhinoceros','A steady, knowledgeable Maximal whose technical skills support the team.','Rhinox is often the practical and level-headed member of the Beast Wars crew.',['Beast Wars','Rise of the Beasts'],'heavy',['#66835d','#8b7041','#a6a99d','#eebd5f']],
  ['Megatron (Beast Wars)','Predacons','Leader','Tyrannosaurus','A theatrical Predacon leader who shares a name with the legendary Decepticon.','The Beast Wars Megatron is a separate character from the original Megatron.',['Beast Wars'],'dino',['#874da7','#52376e','#a49bb4','#f8b54e']],
  ['Blackarachnia','Predacons','Strategist','Spider','An ambitious, independent character whose loyalties develop throughout Beast Wars.','Her allegiance changes during her story, and other continuities portray her differently.',['Beast Wars','Animated'],'crest',['#57416c','#282938','#9b91ad','#e9b94b']],
  ['Dinobot','Predacons','Warrior','Velociraptor','A proud warrior whose personal code leads him toward the Maximals.','Dinobot begins with the Predacons in Beast Wars and later changes allegiance.',['Beast Wars'],'dino',['#ad8e52','#78623b','#a9a1a2','#e65956']],
  ['Waspinator','Predacons','Flyer','Wasp','A persistent, often comedic Predacon with a memorable insect-inspired design.','Waspinator’s recurring misadventures became a fan-favorite part of Beast Wars.',['Beast Wars','Animated'],'wing',['#4c9868','#d6ab39','#859b8e','#ff5355']]
];
const CHARACTERS = entries.map(([name,faction,role,alt,summary,note,series,form,palette])=>({
  id:slugify(name),name,faction,role,alt,summary,note,series,form,palette
}));
const ERAS = [
  ['1984','The original generation','G1','The original toy line and animated series introduced the Autobots, Decepticons and the world of Cybertron.'],
  ['1986','The animated movie','G1','The feature film introduced new characters and a new chapter for the leadership of the Autobots.'],
  ['1996','Beast Wars','Beast Wars','Maximals and Predacons brought beast modes and computer animation to the franchise.'],
  ['2007','Live-action cinema','Live action','The live-action film introduced a new cinematic interpretation of the Transformers.'],
  ['2007','Animated','Animated','Transformers Animated reimagined familiar characters with a distinctive visual style.'],
  ['2010','Transformers: Prime','Prime','This animated continuity explored a small Autobot team on Earth.'],
  ['2022','EarthSpark','EarthSpark','EarthSpark introduced the Terrans, a new generation of Transformers born on Earth.'],
  ['2024','Transformers One','Transformers One','An animated origin story follows Orion Pax and D-16 on Cybertron.']
];
const QUIZ = [
  ['Who leads the Autobots in many continuities?','Optimus Prime','Jazz','Ratchet','Wheeljack','Optimus Prime is the best-known leader of the Autobots.'],
  ['Which Autobot is often a yellow car?','Bumblebee','Ironhide','Ultra Magnus','Jetfire','Bumblebee is frequently shown with a yellow car alternate mode.'],
  ['Who is known for ambitious leadership rivalries?','Starscream','Ratchet','Cheetor','Rhinox','Starscream frequently challenges Megatron’s leadership.'],
  ['Which faction is led by Optimus Primal in Beast Wars?','Maximals','Autobots','Decepticons','Terrans','Optimus Primal leads the Maximals.'],
  ['Which Decepticon is associated with communications?','Soundwave','Shockwave','Skywarp','Blackout','Soundwave is the Decepticons’ distinctive communications specialist.'],
  ['Who leads the Dinobots?','Grimlock','Jazz','Hot Rod','Bumblebee','Grimlock is the best-known Dinobot leader.'],
  ['Which Autobot is an inventor?','Wheeljack','Ironhide','Arcee','Ultra Magnus','Wheeljack is known for his experiments and inventions.'],
  ['Which series introduced the Terrans?','EarthSpark','Beast Wars','Animated','Transformers: Prime','EarthSpark introduced a new generation born on Earth.'],
  ['Which character has a signature single eye?','Shockwave','Jazz','Hot Rod','Jetfire','Shockwave is commonly depicted with a single glowing eye.'],
  ['Which character is a Maximal scout in Beast Wars?','Cheetor','Skywarp','Barricade','Blitzwing','Cheetor is a young, energetic Maximal scout.'],
  ['Who becomes Rodimus Prime in the 1986 movie?','Hot Rod','Ultra Magnus','Grimlock','Jazz','Hot Rod takes the name Rodimus Prime after receiving the Matrix.'],
  ['Which film follows Orion Pax and D-16 on Cybertron?','Transformers One','EarthSpark','Beast Wars','Transformers: Prime','Transformers One tells an origin story about Orion Pax and D-16.'],
  ['Which Autobot is a medical specialist?','Ratchet','Starscream','Waspinator','Skywarp','Ratchet is the team’s well-known medical specialist.'],
  ['Which two groups are central to Beast Wars?','Maximals and Predacons','Autobots and Terrans','Maximals and Junkions','Decepticons and Quintessons','Beast Wars follows the Maximals and Predacons.']
];
