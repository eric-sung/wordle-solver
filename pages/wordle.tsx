import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';

// List of 5-letter words (shuffled)
const shuffleArray = (array: string[]) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const WORDS = shuffleArray([
  'ABOUT', 'ABOVE', 'ABUSE', 'ACTOR', 'ACUTE', 'ADAPT', 'ADMIT', 'ADOPT', 'ADULT', 'AFTER',
  'AGAIN', 'AGENT', 'AGILE', 'AGLOW', 'AGONY', 'AGREE', 'AHEAD', 'AISLE', 'ALARM', 'ALBUM',
  'ALERT', 'ALGAE', 'ALIBI', 'ALIEN', 'ALIKE', 'ALIVE', 'ALLAY', 'ALLEY', 'ALLOT', 'ALLOW',
  'ALOFT', 'ALOHA', 'ALONE', 'ALONG', 'ALOOF', 'ALOUD', 'ALPHA', 'ALTAR', 'ALTER', 'AMASS',
  'AMAZE', 'AMBER', 'AMEND', 'AMISS', 'AMONG', 'AMPLE', 'AMPLY', 'AMUSE', 'ANGEL', 'ANGER',
  'ANGLE', 'ANGRY', 'ANGST', 'ANIME', 'ANKLE', 'ANNEX', 'ANNOY', 'ANNUL', 'APART', 'APHID',
  'APPLE', 'APPLY', 'APRON', 'APTLY', 'ARBOR', 'ARDOR', 'ARENA', 'ARGUE', 'ARISE', 'ARMOR',
  'AROMA', 'AROSE', 'ARRAY', 'ARROW', 'ARSON', 'ARTSY', 'ASCOT', 'ASHEN', 'ASIDE', 'ASKEW',
  'ASSAY', 'ASSET', 'ATOLL', 'ATONE', 'AUDIO', 'AUDIT', 'AVAIL', 'AVERT', 'AWAIT', 'AWAKE',
  'AWARD', 'AWARE', 'AWFUL', 'AWOKE', 'AXIOM', 'AZURE', 'BADGE', 'BADLY', 'BAGEL', 'BAGGY',
  'BAKER', 'BALER', 'BARGE', 'BARON', 'BASIC', 'BATHE', 'BATON', 'BATTY', 'BAWDY', 'BAYOU',
  'BEACH', 'BEADY', 'BEARD', 'BEAST', 'BEECH', 'BEEFY', 'BEGET', 'BEGIN', 'BEIGE', 'BEING',
  'BELCH', 'BELIE', 'BELLY', 'BELOW', 'BENCH', 'BERET', 'BERRY', 'BERTH', 'BESET', 'BIBLE',
  'BICEP', 'BIDDY', 'BIGOT', 'BILGE', 'BILLY', 'BINGE', 'BIRCH', 'BIRTH', 'BLACK', 'BLAME',
  'BLAND', 'BLANK', 'BLARE', 'BLAST', 'BLAZE', 'BLEAK', 'BLEAT', 'BLEED', 'BLEEP', 'BLEND',
  'BLESS', 'BLIMP', 'BLIND', 'BLINK', 'BLISS', 'BLITZ', 'BLOAT', 'BLOCK', 'BLOKE', 'BLOND',
  'BLOOD', 'BLOOM', 'BLOWN', 'BLUER', 'BLUFF', 'BLUNT', 'BLURB', 'BLURT', 'BLUSH', 'BOARD',
  'BOAST', 'BOBBY', 'BONEY', 'BONGO', 'BONUS', 'BOOST', 'BOOZE', 'BOOZY', 'BORAX', 'BORNE',
  'BOSOM', 'BOUGH', 'BOULE', 'BOUND', 'BOWEL', 'BOXER', 'BRACE', 'BRAID', 'BRAIN', 'BRAKE',
  'BRAND', 'BRASH', 'BRASS', 'BRAVE', 'BREAD', 'BREAK', 'BREED', 'BRIAR', 'BRIBE', 'BRICK',
  'BRIDE', 'BRINE', 'BRING', 'BRINK', 'BRISK', 'BROAD', 'BROIL', 'BROKE', 'BROOD', 'BROOK',
  'BROOM', 'BROTH', 'BROWN', 'BRUNT', 'BRUSH', 'BRUTE', 'BUDDY', 'BUDGE', 'BUGGY', 'BUGLE',
  'BUILD', 'BUILT', 'BULGE', 'BULKY', 'BULLY', 'BUNCH', 'BURLY', 'BURNT', 'BURST', 'BUSED',
  'BUTCH', 'BUTTE', 'BUXOM', 'BUYER', 'CABIN', 'CABLE', 'CACAO', 'CACHE', 'CACTI', 'CADDY',
  'CADET', 'CAGEY', 'CAIRN', 'CAMEL', 'CAMEO', 'CANAL', 'CANDY', 'CANNY', 'CANOE', 'CANON',
  'CAPER', 'CARAT', 'CARGO', 'CAROL', 'CARRY', 'CARVE', 'CASTE', 'CATCH', 'CATER', 'CAULK',
  'CAUSE', 'CEDAR', 'CHAFE', 'CHAIN', 'CHAIR', 'CHALK', 'CHAMP', 'CHANT', 'CHAOS', 'CHARM',
  'CHART', 'CHASE', 'CHASM', 'CHEAP', 'CHEAT', 'CHECK', 'CHEEK', 'CHEER', 'CHESS', 'CHEST',
  'CHICK', 'CHIDE', 'CHIEF', 'CHILD', 'CHILI', 'CHILL', 'CHIME', 'CHINA', 'CHIRP', 'CHOCK',
  'CHOIR', 'CHOKE', 'CHORD', 'CHUNK', 'CHURN', 'CIDER', 'CIGAR', 'CINCH', 'CIRCA', 'CIVIC',
  'CLASS', 'CLEAN', 'CLEAR', 'CLERK', 'CLICK', 'CLIMB', 'CLING', 'CLOCK', 'CLOSE', 'CLOTH',
  'CLOUD', 'CLOUT', 'CLOVE', 'CLOWN', 'CLUCK', 'COAST', 'COCOA', 'COLON', 'COMET', 'COMMA',
  'CONDO', 'CONIC', 'CORNY', 'COULD', 'COVEN', 'COVER', 'COVET', 'COWER', 'COYLY', 'CRAMP',
  'CRANE', 'CRANK', 'CRASS', 'CRATE', 'CRAVE', 'CRAWL', 'CRAZE', 'CRAZY', 'CREDO', 'CREST',
  'CRICK', 'CRIMP', 'CRISP', 'CROAK', 'CRONY', 'CROOK', 'CROSS', 'CRUMB', 'CRUST', 'CRYPT',
  'CUMIN', 'CURIO', 'CURLY', 'CYNIC', 'DADDY', 'DAISY', 'DANCE', 'DANDY', 'DEATH', 'DEBAR',
  'DEBIT', 'DEBUG', 'DEBUT', 'DECAL', 'DECAY', 'DECOY', 'DECRY', 'DEFER', 'DEIGN', 'DELAY',
  'DELTA', 'DELVE', 'DENIM', 'DEPOT', 'DEPTH', 'DERBY', 'DETER', 'DETOX', 'DEUCE', 'DEVIL',
  'DIARY', 'DIGIT', 'DINER', 'DINGO', 'DINGY', 'DISCO', 'DITTO', 'DODGE', 'DONOR', 'DONUT',
  'DOPEY', 'DOUBT', 'DOWRY', 'DOZEN', 'DRAFT', 'DRAIN', 'DRAKE', 'DRAMA', 'DRANK', 'DRAWN',
  'DREAD', 'DREAM', 'DRINK', 'DRIVE', 'DROLL', 'DROOL', 'DROOP', 'DROSS', 'DRUID', 'DRUNK',
  'DUCHY', 'DUTCH', 'DUVET', 'DWARF', 'DWELL', 'DWELT', 'DYING', 'EAGER', 'EAGLE', 'EARTH',
  'EASEL', 'EATEN', 'EERIE', 'EGRET', 'EJECT', 'ELATE', 'ELBOW', 'ELDER', 'ELECT', 'ELOPE',
  'ELUDE', 'EMAIL', 'EMBED', 'EMPTY', 'ENACT', 'ENDOW', 'ENEMA', 'ENJOY', 'ENNUI', 'ENTER',
  'EPOCH', 'EPOXY', 'EQUAL', 'ERODE', 'ERROR', 'ERUPT', 'ESSAY', 'ETHIC', 'ETHOS', 'EVADE',
  'EVERY', 'EXACT', 'EXCEL', 'EXERT', 'EXILE', 'EXIST', 'EXPEL', 'EXTRA', 'EXULT', 'FACET',
  'FAIRY', 'FAULT', 'FAVOR', 'FEAST', 'FEIGN', 'FELLA', 'FELON', 'FENCE', 'FERRY', 'FETAL',
  'FETCH', 'FETID', 'FETUS', 'FEVER', 'FEWER', 'FIBER', 'FICUS', 'FIELD', 'FIEND', 'FIFTY',
  'FILTH', 'FINAL', 'FINCH', 'FINER', 'FIRST', 'FISHY', 'FIXER', 'FIZZY', 'FJORD', 'FLAIL',
  'FLAIR', 'FLAME', 'FLANK', 'FLARE', 'FLASK', 'FLESH', 'FLICK', 'FLING', 'FLINT', 'FLIRT',
  'FLOAT', 'FLOCK', 'FLOOD', 'FLOOR', 'FLORA', 'FLOSS', 'FLOUR', 'FLOUT', 'FLUFF', 'FLUID',
  'FLUKE', 'FLUME', 'FLUNG', 'FLUNK', 'FLUSH', 'FLUTE', 'FLYER', 'FOCAL', 'FOGGY', 'FOLLY',
  'FORAY', 'FORGE', 'FORGO', 'FORTE', 'FORTH', 'FORTY', 'FOUND', 'FOYER', 'FRAIL', 'FRAME',
  'FRANK', 'FRAUD', 'FREAK', 'FREED', 'FREER', 'FRESH', 'FRIED', 'FROCK', 'FROND', 'FRONT',
  'FROST', 'FROTH', 'FROZE', 'FRUIT', 'FUDGE', 'FUGUE', 'FULLY', 'FUNGI', 'FUNKY', 'FUNNY',
  'GAMER', 'GAMMA', 'GAMUT', 'GASSY', 'GAUDY', 'GAUZE', 'GAWKY', 'GAZER', 'GECKO', 'GENRE',
  'GHOST', 'GHOUL', 'GIANT', 'GIDDY', 'GIRTH', 'GIVEN', 'GLASS', 'GLEAM', 'GLEAN', 'GLIDE',
  'GLINT', 'GLOAT', 'GLOOM', 'GLORY', 'GLOVE', 'GLYPH', 'GNASH', 'GOLEM', 'GOOFY', 'GOOSE',
  'GORGE', 'GOUGE', 'GRADE', 'GRAIL', 'GRAND', 'GRANT', 'GRAPE', 'GRAPH', 'GRATE', 'GRAVE',
  'GRAVY', 'GRIEF', 'GRILL', 'GRIME', 'GRIMY', 'GRIND', 'GRIPE', 'GROAN', 'GROIN', 'GROOM',
  'GROPE', 'GROSS', 'GROUP', 'GROUT', 'GROVE', 'GROWL', 'GRUEL', 'GRUFF', 'GRUNT', 'GUARD',
  'GUEST', 'GUILD', 'GULLY', 'GUPPY', 'HAIRY', 'HAPPY', 'HATCH', 'HATER', 'HAVOC', 'HAZEL',
  'HEADY', 'HEARD', 'HEART', 'HEATH', 'HEIST', 'HELIX', 'HELLO', 'HERON', 'HILLY', 'HIPPO',
  'HIPPY', 'HITCH', 'HOARD', 'HOBBY', 'HOMER', 'HORDE', 'HORNY', 'HOTEL', 'HOTLY', 'HOUND',
  'HOUSE', 'HOVEL', 'HOVER', 'HOWDY', 'HUMAN', 'HUMID', 'HUMOR', 'HUMPH', 'HUNKY', 'HURRY',
  'HUTCH', 'HYPER', 'IGLOO', 'IMPEL', 'INANE', 'INDEX', 'INEPT', 'INERT', 'INFER', 'INPUT',
  'INTER', 'IONIC', 'IRATE', 'IRONY', 'ISLET', 'IVORY', 'JAUNT', 'JAZZY', 'JOKER', 'JOUST',
  'JUDGE', 'JUICY', 'JUMBO', 'JUMPY', 'JUNTA', 'JUNTO', 'JUROR', 'KARMA', 'KAYAK', 'KAZOO',
  'KEBAB', 'KHAKI', 'KINKY', 'KIOSK', 'KITTY', 'KNACK', 'KNEAD', 'KNOLL', 'KOALA', 'LABEL',
  'LABOR', 'LADEN', 'LAPSE', 'LARGE', 'LARVA', 'LATTE', 'LAYER', 'LEAFY', 'LEAPT', 'LEMUR',
  'LEPER', 'LEVEL', 'LIGHT', 'LILAC', 'LINEN', 'LIVER', 'LIVID', 'LLAMA', 'LOFTY', 'LOGIC',
  'LOOPY', 'LOVER', 'LOWER', 'LOYAL', 'LUCKY', 'LUNAR', 'LUNCH', 'LUNGE', 'LUSTY', 'LYING',
  'LYMPH', 'LYRIC', 'MACAW', 'MADAM', 'MADLY', 'MAFIA', 'MAGIC', 'MAGMA', 'MAIZE', 'MAJOR',
  'MANLY', 'MANOR', 'MAPLE', 'MARCH', 'MARRY', 'MARSH', 'MASON', 'MASSE', 'MATCH', 'MATEY',
  'MAUVE', 'MAXIM', 'MAYBE', 'MAYOR', 'MEDAL', 'MERCY', 'MERIT', 'METAL', 'METRO', 'MICRO',
  'MIDST', 'MIMIC', 'MINCE', 'MODEL', 'MOIST', 'MOLAR', 'MONEY', 'MONTH', 'MOOSE', 'MOSSY',
  'MOTOR', 'MOTTO', 'MOULT', 'MOUNT', 'MOURN', 'MOUSE', 'MOVIE', 'MUCKY', 'MUSIC', 'MUSKY',
  'NAIVE', 'NANNY', 'NASTY', 'NATAL', 'NAVAL', 'NEEDY', 'NEVER', 'NICER', 'NIGHT', 'NINJA',
  'NINTH', 'NOISY', 'NORTH', 'NURSE', 'NUTTY', 'NYLON', 'OASIS', 'OBESE', 'OCCUR', 'OCEAN',
  'OFTEN', 'OLDEN', 'OLIVE', 'OMBRE', 'ONION', 'ONSET', 'OPERA', 'OTHER', 'OUGHT', 'OUTDO',
  'OXIDE', 'PANEL', 'PANIC', 'PAPER', 'PARER', 'PARRY', 'PARSY', 'PARTY', 'PASTA', 'PATTY',
  'PAUSE', 'PEACH', 'PEARL', 'PECAN', 'PENNE', 'PENNY', 'PERCH', 'PERKY', 'PESKY', 'PHONE',
  'PHONY', 'PHOTO', 'PIANO', 'PICKY', 'PIETY', 'PILOT', 'PINEY', 'PINKY', 'PINTO', 'PIPER',
  'PIQUE', 'PIXIE', 'PLANK', 'PLANT', 'PLATE', 'PLAZA', 'PLUCK', 'PLUNK', 'POESY', 'POINT',
  'POISE', 'POKER', 'POLKA', 'POLYP', 'POOCH', 'POPPY', 'PORCH', 'POSER', 'POUCH', 'POUND',
  'POWER', 'PRANK', 'PRICE', 'PRICK', 'PRIDE', 'PRIME', 'PRIMO', 'PRINT', 'PRIZE', 'PROBE',
  'PROPS', 'PROSE', 'PROVE', 'PROWL', 'PROXY', 'PRUDE', 'PRUNE', 'PSALM', 'PULPY', 'PURGE',
  'QUALM', 'QUART', 'QUASH', 'QUASI', 'QUEEN', 'QUERY', 'QUIET', 'QUILL', 'QUILT', 'QUIRK',
  'QUOTH', 'RADIO', 'RAINY', 'RALLY', 'RANCH', 'RANGE', 'RATIO', 'REACT', 'REALM', 'REBEL',
  'REBUS', 'REBUT', 'RECAP', 'REGAL', 'RELAX', 'RELAY', 'RELIC', 'RENEW', 'REPAY', 'REPEL',
  'RERUN', 'RESET', 'RETRO', 'REVEL', 'RHINO', 'RHYME', 'RIDER', 'RIDGE', 'RIFLE', 'RIGHT',
  'RIPER', 'RIVAL', 'ROBIN', 'ROBOT', 'ROMAN', 'ROOMY', 'ROUGE', 'ROUND', 'ROUSE', 'ROYAL',
  'RUDDY', 'RUDER', 'RUPEE', 'RUSTY', 'SAINT', 'SALAD', 'SASSY', 'SAUCY', 'SAUNA', 'SCALD',
  'SCARE', 'SCARF', 'SCOLD', 'SCORN', 'SCOUR', 'SCOUT', 'SCRAM', 'SCRAP', 'SCRUB', 'SEDAN',
  'SEEDY', 'SENSE', 'SEPIA', 'SERVE', 'SEVER', 'SHADE', 'SHAKE', 'SHAME', 'SHARD', 'SHAWL',
  'SHELF', 'SHELL', 'SHIED', 'SHIFT', 'SHINE', 'SHIRE', 'SHIRK', 'SHORN', 'SHOWY', 'SHRUB',
  'SHRUG', 'SHYLY', 'SIEGE', 'SISSY', 'SKILL', 'SKIMP', 'SKIRT', 'SKUNK', 'SLANG', 'SLATE',
  'SLEEK', 'SLOSH', 'SLOTH', 'SLUMP', 'SLUNG', 'SLURP', 'SLYLY', 'SMACK', 'SMALL', 'SMART',
  'SMASH', 'SMEAR', 'SMELT', 'SMILE', 'SMIRK', 'SMITE', 'SMITH', 'SNACK', 'SNAKY', 'SNARL',
  'SNEAK', 'SNIFF', 'SNOUT', 'SOGGY', 'SOLAR', 'SOLID', 'SOLVE', 'SONIC', 'SOUND', 'SOWER',
  'SPACE', 'SPADE', 'SPEAK', 'SPEAR', 'SPECK', 'SPEED', 'SPELL', 'SPEND', 'SPENT', 'SPICE',
  'SPIEL', 'SPIKE', 'SPILL', 'SPIRE', 'SPLAT', 'SPLIT', 'SPOIL', 'SPOKE', 'SPOOF', 'SPOOK',
  'SPOOL', 'SPOON', 'SPORE', 'SPORT', 'SPOUT', 'SPRAY', 'SQUAD', 'SQUAT', 'STAFF', 'STAGE',
  'STAID', 'STAIR', 'STALE', 'STALK', 'STAMP', 'STAND', 'STARK', 'START', 'STASH', 'STATE',
  'STAVE', 'STEAD', 'STEAM', 'STEEL', 'STEEP', 'STICK', 'STIFF', 'STILL', 'STILT', 'STING',
  'STINK', 'STOCK', 'STOIC', 'STOLE', 'STOMP', 'STONE', 'STOOL', 'STOOP', 'STORM', 'STORY',
  'STOVE', 'STRAP', 'STRAW', 'STRIP', 'STRUT', 'STUDY', 'STUFF', 'STUMP', 'STUNG', 'STUNK',
  'STUNT', 'STYLE', 'SUGAR', 'SULKY', 'SURER', 'SURLY', 'SUSHI', 'SWAMI', 'SWAMP', 'SWARM',
  'SWEAR', 'SWEAT', 'SWEEP', 'SWEET', 'SWILL', 'SWINE', 'SWIRL', 'SWORD', 'SWORN', 'SYRUP',
  'TABBY', 'TABOO', 'TACIT', 'TACKY', 'TAFFY', 'TAINT', 'TAKEN', 'TALON', 'TANGY', 'TAPER',
  'TAPIR', 'TARDY', 'TASTE', 'TASTY', 'TAUNT', 'TAWNY', 'TEARY', 'TEASE', 'TEMPO', 'TENTH',
  'TEPEE', 'THEIR', 'THEME', 'THERE', 'THIEF', 'THIGH', 'THING', 'THIRD', 'THORN', 'THOSE',
  'THUMB', 'THUMP', 'THYME', 'TIARA', 'TIBIA', 'TIGER', 'TILDE', 'TIMER', 'TIPPY', 'TODAY',
  'TOKEN', 'TONIC', 'TOPAZ', 'TOXIC', 'TRACE', 'TRACK', 'TRADE', 'TRAIN', 'TRAIT', 'TRASH',
  'TRAWL', 'TREAT', 'TREND', 'TRIAD', 'TRIBE', 'TRICE', 'TRITE', 'TROLL', 'TROPE', 'TROVE',
  'TRUCE', 'TRUCK', 'TRULY', 'TRUMP', 'TRUNK', 'TUBER', 'TULLE', 'TWANG', 'TWEAK', 'TWEED',
  'TWICE', 'TWINE', 'TWIRL', 'TWIST', 'TWIXT', 'UNFED', 'UNFIT', 'UNIFY', 'UNITE', 'UNLIT',
  'UNMET', 'UNSET', 'UNTIE', 'UNZIP', 'UPPER', 'UPSET', 'USAGE', 'USHER', 'USING', 'USUAL',
  'USURP', 'UTTER', 'VAGUE', 'VALET', 'VALOR', 'VAPID', 'VENOM', 'VERGE', 'VERSUS', 'VIGOR',
  'VIOLA', 'VIPER', 'VIRAL', 'VIRUS', 'VISOR', 'VISTA', 'VIVID', 'VODKA', 'VOILA', 'VOTER',
  'VOUCH', 'WACKY', 'WALTZ', 'WASTE', 'WATCH', 'WEARY', 'WEDGE', 'WHACK', 'WHARF', 'WHEAT',
  'WHEEL', 'WHELP', 'WHERE', 'WHICH', 'WHIFF', 'WHINE', 'WHIRL', 'WHISK', 'WHOOP', 'WINCE',
  'WINDY', 'WOKEN', 'WOMAN', 'WOOER', 'WORDY', 'WORLD', 'WORRY', 'WORSE', 'WORST', 'WORTH',
  'WOULD', 'WOUND', 'WOVEN', 'WRATH', 'WRING', 'WRIST', 'WRITE', 'WRONG', 'WROTE', 'WRUNG',
  'YACHT', 'YEARN', 'YIELD', 'YOUNG', 'YOUTH', 'ZEBRA'
]);

// Get a consistent daily word based on the date
const getDailyWord = () => {
  const today = new Date().toDateString();
  const seed = new Date(today).getTime();
  const index = seed % WORDS.length;
  return WORDS[index];
};

type LetterState = 'correct' | 'present' | 'absent' | 'empty';

interface TileProps {
  letter: string;
  state: LetterState;
  position?: 'tbd' | number;
  animate?: boolean;
}

const Tile = ({ letter, state, position = 'tbd', animate = false }: TileProps) => {
  const getBackgroundColor = () => {
    switch (state) {
      case 'correct': return 'bg-green-500';
      case 'present': return 'bg-yellow-500';
      case 'absent': return 'bg-gray-500';
      default: return 'bg-white border-2 border-gray-300';
    }
  };

  return (
    <div 
      className={`w-12 h-12 md:w-16 md:h-16 flex items-center justify-center text-2xl font-bold rounded-md ${getBackgroundColor()} 
      ${state !== 'empty' ? 'text-white' : 'text-gray-800'}
      ${animate ? 'animate-flip' : ''}`}
      style={{
        animationDelay: position !== 'tbd' ? `${position * 100}ms` : '0ms',
        transform: state !== 'empty' ? 'rotateX(0deg)' : 'rotateX(90deg)',
        transition: 'transform 0.3s ease-in-out, background-color 0.3s ease-in-out'
      }}
    >
      {letter}
    </div>
  );
};

export default function Wordle() {
  const [guess, setGuess] = useState('');
  const [guesses, setGuesses] = useState<string[]>([]);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [message, setMessage] = useState('Guess the 5-letter word!');
  const [dailyWord, setDailyWord] = useState('');
  const [showHelp, setShowHelp] = useState(false);

  // Initialize daily word
  useEffect(() => {
    setDailyWord(getDailyWord());
  }, []);

  const checkGuess = useCallback((guess: string) => {
    if (guess.length !== 5) return null;
    
    const result: LetterState[] = Array(5).fill('absent');
    const targetLetters = dailyWord.split('');
    const guessLetters = guess.toUpperCase().split('');
    
    // First pass: mark correct letters
    guessLetters.forEach((letter, i) => {
      if (letter === targetLetters[i]) {
        result[i] = 'correct';
        targetLetters[i] = ''; // Mark as used
      }
    });
    
    // Second pass: mark present letters
    guessLetters.forEach((letter, i) => {
      if (result[i] !== 'correct') {
        const index = targetLetters.indexOf(letter);
        if (index !== -1) {
          result[i] = 'present';
          targetLetters[index] = ''; // Mark as used
        }
      }
    });
    
    return result;
  }, [dailyWord]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (guess.length !== 5) {
      setMessage('Word must be 5 letters!');
      return;
    }
    
    // if (!WORDS.includes(guess.toUpperCase())) {
    //   setMessage('Not in word list!');
    //   return;
    // }
    
    const newGuesses = [...guesses, guess.toUpperCase()];
    setGuesses(newGuesses);
    
    if (guess.toUpperCase() === dailyWord) {
      setGameStatus('won');
      setMessage(`You won in ${newGuesses.length} ${newGuesses.length === 1 ? 'try' : 'tries'}!`);
    } else if (newGuesses.length >= 6) {
      setGameStatus('lost');
      setMessage(`Game Over! The word was ${dailyWord}`);
    } else {
      setMessage('');
    }
    
    setGuess('');
  };

  const renderGuesses = () => {
    return Array(6).fill(null).map((_, row) => {
      const guess = guesses[row] || '';
      const result = guess ? checkGuess(guess) : null;
      
      return (
        <div key={row} className="flex gap-2 mb-2">
          {Array(5).fill(null).map((_, col) => {
            const letter = guess[col] || '';
            const state = result ? result[col] : 'empty';
            return (
              <Tile 
                key={col} 
                letter={letter} 
                state={state}
                position={col}
                animate={!!letter}
              />
            );
          })}
        </div>
      );
    });
  };

  const renderKeyboard = () => {
    const rows = [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
      ['Enter', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
    ];

    const getKeyState = (key: string): LetterState => {
      for (const guess of guesses) {
        const guessUpper = guess.toUpperCase();
        const result = checkGuess(guessUpper);
        if (!result) continue;
        
        const index = guessUpper.indexOf(key);
        if (index !== -1) {
          if (result[index] === 'correct') return 'correct';
          if (result[index] === 'present') return 'present';
          return 'absent';
        }
      }
      return 'empty';
    };

    return (
      <div className="mt-8 space-y-2">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1">
            {row.map((key) => (
              <button
                key={key}
                className={`flex-1 max-w-8 h-12 md:max-w-12 md:h-14 flex items-center justify-center rounded font-bold text-sm md:text-base
                  ${key === 'Enter' || key === '⌫' ? 'flex-[1.5] text-xs' : ''}
                  ${getKeyState(key) === 'correct' ? 'bg-green-500 text-white' : 
                    getKeyState(key) === 'present' ? 'bg-yellow-500 text-white' :
                    getKeyState(key) === 'absent' ? 'bg-gray-500 text-white' :
                    'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
                onClick={() => {
                  if (key === '⌫') {
                    setGuess(prev => prev.slice(0, -1));
                  } else if (key === 'Enter') {
                    handleSubmit(new Event('submit') as any);
                  } else if (guess.length < 5) {
                    setGuess(prev => prev + key.toLowerCase());
                  }
                }}
              >
                {key}
              </button>
            ))}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-8 px-4">
      <Head>
        <title>Daily Wordle - Word Finder</title>
        <meta name="description" content="Play the daily Wordle game" />
      </Head>

      <div className="w-full max-w-md">
        <header className="text-center mb-6 relative">
          <div className="relative w-full">
            <div className="flex flex-col items-center gap-1">
              <h1 className="text-3xl font-bold text-gray-800">Daily Wordle</h1>
              <p className="text-sm text-gray-500">
                {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <button 
              onClick={() => setShowHelp(true)}
              className="absolute top-0 right-0 w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-base font-bold hover:bg-gray-300 transition-colors"
              aria-label="How to play"
            >
              ?
            </button>
          </div>
          {message && (
            <div className={`mt-2 p-2 rounded ${gameStatus === 'won' ? 'bg-green-100 text-green-800' : 
              gameStatus === 'lost' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
              {message}
            </div>
          )}
        </header>

        <div className="bg-white p-6 rounded-xl shadow-md mb-6">
          <div className="flex flex-col items-center">
            {renderGuesses()}
            
            {gameStatus === 'playing' && (
              <form onSubmit={handleSubmit} className="mt-4 w-full">
                <div className="relative">
                  <input
                    type="text"
                    value={guess}
                    onChange={(e) => {
                      const value = e.target.value.toUpperCase().replace(/[^A-Za-z]/g, '').slice(0, 5);
                      setGuess(value);
                    }}
                    maxLength={5}
                    className="w-full p-3 border-2 border-gray-300 rounded-md text-center text-xl font-mono uppercase"
                    disabled={true}
                    autoFocus
                  />
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                    {guess.length}/5
                  </div>
                </div>
                <button
                  type="submit"
                  className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
                  disabled={guess.length !== 5}
                >
                  Submit Guess
                </button>
              </form>
            )}

            {(gameStatus === 'won' || gameStatus === 'lost') && (
              <button
                onClick={() => window.location.reload()}
                className="mt-4 bg-blue-600 text-white py-2 px-6 rounded-md hover:bg-blue-700 transition-colors"
              >
                Play Again
              </button>
            )}
          </div>
        </div>

        {renderKeyboard()}

        <div className="text-center mt-8 text-sm text-gray-600">
          <p>New word in: {new Date().toLocaleDateString('en-US', { weekday: 'long' })}</p>
          <p className="mt-2">
            <Link href="/howtoplay" className="text-blue-600 hover:underline">
              How to Play
            </Link>
            {' • '}
            <Link href="/" className="text-blue-600 hover:underline">
              Back to Home
            </Link>
          </p>
        </div>
      </div>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowHelp(false)}>
          <div className="bg-white rounded-xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">How to Play</h2>
              <button 
                onClick={() => setShowHelp(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4 text-gray-700">
              <p>Guess the <strong>WORDLE</strong> in 6 tries.</p>
              
              <div className="space-y-2">
                <p>• Each guess must be a valid 5-letter word.</p>
                <p>• The color of the tiles will change to show how close your guess was to the word.</p>
              </div>
              
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="font-semibold mb-2">Examples</p>
                
                <div className="flex gap-2 mb-4">
                  {['W', 'E', 'A', 'R', 'Y'].map((letter, i) => (
                    <div key={i} className={`w-10 h-10 flex items-center justify-center text-white font-bold rounded ${i === 0 ? 'bg-green-500' : 'bg-gray-500'}`}>
                      {letter}
                    </div>
                  ))}
                </div>
                <p><strong>W</strong> is in the word and in the correct spot.</p>
                
                <div className="flex gap-2 my-4">
                  {['P', 'I', 'L', 'L', 'S'].map((letter, i) => (
                    <div key={i} className={`w-10 h-10 flex items-center justify-center text-white font-bold rounded ${i === 1 ? 'bg-yellow-500' : 'bg-gray-500'}`}>
                      {letter}
                    </div>
                  ))}
                </div>
                <p><strong>I</strong> is in the word but in the wrong spot.</p>
                
                <div className="flex gap-2 my-4">
                  {['V', 'A', 'G', 'U', 'E'].map((letter, i) => (
                    <div key={i} className="w-10 h-10 flex items-center justify-center text-white font-bold rounded bg-gray-500">
                      {letter}
                    </div>
                  ))}
                </div>
                <p>None of these letters are in the word in any spot.</p>
              </div>
              
              <div className="pt-2">
                <p className="font-semibold">A new WORDLE will be available each day!</p>
              </div>
            </div>
            
            <div className="mt-6 text-center">
              <button
                onClick={() => setShowHelp(false)}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`n        @keyframes flip {
          0% { transform: rotateX(0); }
          50% { transform: rotateX(90deg); }
          100% { transform: rotateX(0); }
        }
        .animate-flip {
          animation: flip 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
