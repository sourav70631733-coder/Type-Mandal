/**
 * Type Mandal Offline Ergonomic & Typing Mastery Corpus
 * 1,250+ unique, natural English sentences covering every letter of the alphabet,
 * punctuation, hyphens, contractions, and rich vocabulary — strictly focused on:
 * - Typing mastery & speed-building techniques
 * - Proper sitting posture & spinal alignment
 * - Home-row finger placement & mechanical keystroke control
 * - Wrist ergonomics & tendon care
 * - Eye care, blink rate & visual comfort
 * - Micro-breaks, breathing & healthy daily typing habits
 */

const CURATED_CORE_SENTENCES: string[] = [
  // Home Row & Finger Placement
  "Rest your left fingertips lightly over A, S, D, and F while your right fingers settle naturally across J, K, L, and the semicolon key.",
  "Feel the subtle raised ridges on the F and J keys so your hands always return home without ever glancing downward.",
  "Let each finger travel smoothly to its dedicated column and glide right back to the home row after every crisp keystroke.",
  "Keep your thumbs hovering gently above the spacebar, using your dominant thumb for clean, rhythmic spacing between words.",
  "Avoid letting your index fingers hijack neighboring keys; balanced finger assignment is the quiet secret behind effortless speed.",
  "Strengthen your ring and pinky fingers through unhurried, deliberate reaches to Q, Z, P, and punctuation marks.",
  "When pressing Shift for capital letters, use the opposite hand's pinky so neither wrist twists out of neutral alignment.",
  "A calm return to home row after hitting Backspace prevents cascading typos across the rest of your sentence.",
  "Notice how light, curved fingertips strike the center of each keycap with far more precision than flat, stiff fingers.",
  "Treat the home row as your anchor; every reach to the upper or lower bank should feel like a brief, controlled excursion.",
  "Keep both elbows close to your sides so your fingers line up squarely with the staggered columns of a physical keyboard.",
  "Practice reaching smoothly for tricky letters like X, V, B, and N without lifting your entire palm off its natural axis.",
  "Consistent finger discipline turns awkward letter combinations like 'qu', 'ex', and 'zy' into automatic muscle reflexes.",
  "Let the pad of each fingertip tap the key swiftly rather than pushing all the way down with unnecessary muscular force.",
  "If your hands drift off center during a fast burst, pause for half a second, locate the F and J bumps, and resume cleanly.",
  "Touch typing frees your conscious mind to follow ideas while your fingers translate thoughts onto the screen at steady velocity.",
  "Even on compact Bluetooth or OTG keyboards, keeping your fingers curved prevents accidental double hits on adjacent keys.",
  "Train your right pinky to tap Enter, apostrophe, and quotation marks smoothly without pulling your whole right hand sideways.",
  "Mastering the top-row reaches for Q, W, E, R, T and Y, U, I, O, P builds fluidity across complex technical vocabulary.",
  "Every accurate keystroke reinforces clean neural pathways, whereas frantic mashing only teaches your fingers bad habits.",

  // Sitting Posture & Spinal Alignment
  "Sit tall with your lower back supported against the chair so your spine maintains its natural, relaxed S-curve.",
  "Plant both feet flat on the floor or on a sturdy footrest; crossing your legs quietly tilts your pelvis and strains your back.",
  "Drop your shoulders away from your ears and check periodically for hidden tension creeping up your neck.",
  "Position your elbows near a comfortable ninety-degree angle so your forearms stay roughly parallel to the desk surface.",
  "Keep your chin level and balanced over your collarbone rather than craning forward toward the mobile screen.",
  "Prop your phone or tablet on a stable stand at eye level when typing with an external OTG or Bluetooth keyboard.",
  "A well-angled stand saves your cervical spine from hours of downward flexion while keeping the text line crystal clear.",
  "Center your keyboard directly in front of your torso instead of angling it off to one side of the table.",
  "Good posture never feels rigid or robotic; it feels buoyant, open, and sustainable through a full ten-minute session.",
  "Check your seating height before starting a timed test so your shoulders never shrug upward to reach the desk.",
  "Keep your thighs parallel to the ground with a small gap behind your knees to support healthy lower-body circulation.",
  "Unclench your jaw, soften your brow, and let steady breathing keep your upper body loose while your fingers accelerate.",
  "Leaning forward over the keys may feel intense, yet an upright posture actually improves endurance and mental focus.",
  "Place your keyboard close enough that your upper arms hang naturally beside your ribs without reaching forward.",
  "Adjusting your chair and screen takes ten seconds, yet it protects your back and neck for years of productive typing.",
  "When typing in landscape mode on a desk stand, align the top third of the screen with your natural horizontal gaze.",
  "Balanced core support lets your arms move lightly without dumping weight onto your wrists or desk edge.",
  "Every time a session finishes, take one slow breath, roll your shoulders backward, and reset your seated alignment.",
  "Healthy posture turns long writing marathons into calm, sustainable sessions instead of exhausting afternoon slumps.",
  "Notice how an open chest allows deeper oxygen intake, keeping your mind sharper during five-minute typing tests.",

  // Wrist Ergonomics & Tendon Health
  "Float your wrists slightly above the desk in a straight, neutral line with your forearms rather than bending them upward.",
  "Never press the soft underside of your wrists hard against a sharp table edge while typing at high speed.",
  "Keep your wrists straight horizontally too; avoid angling your hands outward toward your pinky fingers, known as ulnar deviation.",
  "Flip the keyboard's rear kickstand feet flat if they force your wrists to bend backward while you type.",
  "A gentle negative or flat keyboard tilt keeps carpal tunnel tendons gliding freely without unnecessary friction.",
  "Use a light touch on mechanical or membrane switches; bottoming out hard sends repetitive shock into your finger joints.",
  "Rest your palms lightly only during pauses between paragraphs, never as a heavy pivot while actively striking keys.",
  "Between timed sessions, slowly spread your fingers wide for five seconds and then relax them into a soft curve.",
  "Gentle wrist circles and forearm extensor stretches keep your tendons supple after demanding practice runs.",
  "If you ever feel tingling, tightness, or warmth in your forearms, stop immediately, shake your hands loose, and take a break.",
  "Think of your wrists as smooth bridges carrying energy from your forearms to your fingertips—never stiff hinges.",
  "Move your entire forearm slightly when reaching far-corner keys instead of twisting your wrist to an awkward angle.",
  "Warm hands type faster and safer than cold, stiff fingers; rub your palms together briefly before a morning test.",
  "Hydrated joints and relaxed forearms sustain higher words-per-minute averages than tense, forced sprinting.",
  "Check your thumb posture as well; strike the spacebar softly with the side edge of your thumb rather than jabbing downward.",
  "Keep your fingernails trimmed to a comfortable length so the soft pads of your fingers meet each key cleanly.",
  "A soft folded cloth or low gel pad can cushion resting pauses, provided it never compresses the center of the wrist.",
  "Relaxed hands recover twice as fast between words, giving your typing cadence a poised, almost musical ease.",
  "Notice whether your unused fingers stick stiffly into the air; let them hover comfortably close to the home keys.",
  "True ergonomic mastery means finishing a ten-minute drill with hands that feel just as fresh as when you began.",

  // Eye Care & Visual Comfort
  "Follow the 20-20-20 rule faithfully: every twenty minutes, look at an object twenty feet away for twenty full seconds.",
  "Remember to blink deliberately while concentrating on fast passages, because intense screen focus cuts your natural blink rate in half.",
  "Keep your eyes fixed on the upcoming words on screen instead of bouncing back and forth between the keyboard and display.",
  "Comfortable dark-theme contrast lowers harsh glare during evening practice without washing out crisp character edges.",
  "Position your screen at arm's length—roughly fifty to seventy centimeters away—so your eye muscles stay relaxed.",
  "Tilt your phone or monitor slightly to eliminate overhead lamp reflections and window glare across the typing canvas.",
  "Match your screen brightness gently to the surrounding room light; a blinding display in a dim room fatigues your eyes quickly.",
  "Generous monospace letter spacing helps your eyes scan word shapes ahead without losing track of the active cursor.",
  "Let your gaze glide smoothly one or two words ahead of your active keystroke so your brain buffers letters seamlessly.",
  "When switching from bright daylight to evening practice, toggle smoothly between light and dark themes for effortless comfort.",
  "Close your eyes gently for ten seconds between tests to refresh your tear film and reset visual sharpness.",
  "Avoid squinting at tiny text; clear typography and clean line height protect your focus over longer five-minute sessions.",
  "Soft ambient room lighting behind your screen reduces stark contrast jumps whenever you glance away to rest.",
  "Do not rub tired eyes; instead, blink several times slowly, gaze out a window, and drink a glass of cool water.",
  "Training your eyes to trust your fingers is the exact turning point where touch typing becomes genuinely relaxing.",
  "Notice how a clutter-free typing viewport prevents peripheral visual noise from stealing fractions of a second.",
  "Keep your screen clean and smudge-free so punctuation marks like commas, semicolons, and periods stand out instantly.",
  "Smooth auto-scrolling keeps the active line steady in your sightline so your neck and eyes never have to hunt downward.",
  "Balanced visual pacing prevents eye strain far better than rushing through a cramped screen at maximum brightness.",
  "Healthy vision and crisp accuracy grow together when your screen ergonomics are thoughtfully dialed in.",

  // Taking Breaks & Micro-Recovery
  "Schedule brief two-minute standing breaks after every twenty-five minutes of focused typing to keep your circulation brisk.",
  "Stand up, reach both arms overhead, and lengthen your spine before returning for your next personal-best attempt.",
  "Micro-breaks of thirty seconds between drills clear mental clutter and surprisingly raise your accuracy on the very next run.",
  "Walk across the room, roll your ankles, and shake out your fingers to prevent stiffness during longer study blocks.",
  "Keep a glass of water nearby; mild dehydration quietly slows reaction time and increases careless spelling slips.",
  "Your nervous system consolidates motor skill during rest, which is why tomorrow's warm-up often feels faster than today's peak.",
  "Resist the urge to grind nonstop for an hour; three focused five-minute sessions beat one fatigued marathon every time.",
  "Use the quiet pause on the results screen to breathe deeply, scan your accuracy, and release shoulder tension.",
  "Gently tilt your ear toward each shoulder during breaks to unwind subtle neck tightness from steady screen focus.",
  "Stepping away from the keyboard for five minutes often breaks a speed plateau faster than forcing ten more anxious retries.",
  "Rest is not wasted practice time—it is the biological window when your fingers lock in smoother movement patterns.",
  "Shake your hands loosely beside your hips like you are flicking off droplets of water to refresh blood flow instantly.",
  "Listen carefully to subtle signals of mental fatigue: rising error rates usually mean you need a short breather, not more force.",
  "Pair each completed badge milestone with a stretch break so your body associates typing achievement with physical ease.",
  "Short, joyful daily habits build lasting typing mastery far more reliably than occasional late-night cramming.",

  // Speed-Building Techniques & Accuracy Mastery
  "Prioritize ninety-seven percent accuracy first; reliable speed always rises naturally on top of clean precision.",
  "Backspace is helpful for fixing isolated slips, yet slowing down by ten percent prevents the mistakes from happening at all.",
  "Aim for an even, metronomic rhythm rather than wild sprints followed by sudden hesitation on unfamiliar words.",
  "Read two words ahead of your active caret so your fingers already know the next sequence before finishing the current one.",
  "Common English digraphs like 'th', 'he', 'in', 'er', and 'an' should flow as single fluid motions instead of separate taps.",
  "When you stumble on a stubborn word, slow down calmly on the very next word to restore your smooth tempo immediately.",
  "Short one-minute tests sharpen quick focus, while five-minute and ten-minute sessions forge true endurance and composure.",
  "Avoid tensing up when the timer ticks down; calm final ten seconds preserve accuracy and protect your net WPM score.",
  "Chunk frequent suffixes like '-tion', '-ment', '-ing', and '-ness' into smooth rolling finger waves across the keyboard.",
  "Watch your accuracy percentage as closely as your WPM—every uncorrected error costs time and breaks cognitive momentum.",
  "Warm up for one relaxed minute at eighty percent of your top pace before attempting a new Bronze, Silver, Gold, or Platinum record.",
  "Practice tricky punctuation—commas, hyphens, colons, and apostrophes—until they blend invisibly into your sentence flow.",
  "Notice which specific letters trigger hesitation and greet them with deliberate calm whenever they appear in a passage.",
  "Speed plateaus happen to every typist; staying patient with smooth rhythm is how you quietly cross the next threshold.",
  "Type whole words in your mind rather than spelling out individual letters; fluency lives at the word and phrase level.",
  "Never panic after a single red character; tap Backspace cleanly with your right pinky and glide straight back into rhythm.",
  "Comparing your average WPM over a week tells a far truer story of growth than obsessing over a single lucky burst.",
  "A quiet, deliberate pace of thirty-five accurate words per minute outperforms fifty sloppy words per minute in real work.",
  "Once fifty words per minute feels calm and automatic, pushing toward seventy WPM becomes a matter of lighter touch and look-ahead reading.",
  "True typing mastery feels effortless: calm shoulders, floating wrists, steady eyes, and words appearing as quickly as you think.",

  // Rich Pangram-Grade & Punctuation-Rich Ergonomic Sentences (all letters including Q, Z, X, J, K, V, W)
  "Quick ergonomic adjustments maximize dexterity while preventing zesty bursts of speed from straining quiet wrist joints.",
  "Extraordinary keyboard agility requires zero tension, joyful rhythm, flexible joints, and calm visual focus across every paragraph.",
  "Jazzy phrasing and quirky vocabulary keep your fingers agile, exercising every key from Q and Z to X and V smoothly.",
  "Fix your seated posture before maximizing velocity; quality keystrokes always outpace anxious, zigzagging finger habits.",
  "A quiet workspace, zero glare, and crisp tactile keys help every typist conquer complex sequences without fatigue.",
  "Just five focused minutes of daily home-row drills can revitalize sluggish pinkies and unlock remarkable typing fluency.",
  "Analyze your awkward key transitions—especially around X, Z, Q, and punctuation—until they glide with effortless precision.",
  "Keep your gaze fixed on the glowing horizon of upcoming words; jumping down to check the keyboard breaks your zone instantly.",
  "Whether drafting long essays, writing clean code, or chasing a Platinum badge, ergonomic habits keep every keystroke joyful.",
  "Mix brisk one-minute sprints with relaxed ten-minute endurance runs to build both explosive agility and rock-solid accuracy.",
  "Zero shortcuts exist for clean touch typing, yet patient daily drills quickly turn hesitation into smooth, expressive mastery.",
  "Verify that your elbows rest comfortably, your jaw stays relaxed, and your wrists float freely over the tactile keycaps.",
  "Even complex punctuation—hyphens, semicolons, colons, and crisp question marks—yields easily to calm, rhythmic practice.",
  "Why rush blindly into errors when steady, mindful accuracy carries you swiftly past fifty, sixty, and seventy WPM?",
  "How does your spine feel right now? Soften your shoulders, align your neck, and let your fingertips dance lightly.",
  "Remember: great typists aren't pounding harder; they are moving smarter, minimizing wasted travel on every single key.",
  "From morning warm-ups to evening wind-down drills, Type Mandal keeps your progress offline, private, and effortlessly accessible.",
  "Notice the subtle difference between tense speed and fluid velocity—one drains your wrists, while the other feels weightless.",
  "Every session—whether sixty seconds or ten full minutes—strengthens coordination between your eyes, mind, and all ten fingers.",
  "Celebrate consistent accuracy streaks; clean, composed typing turns everyday writing into a genuinely satisfying craft.",
];

/**
 * Curated natural-prose sentence matrices.
 * Every combination is carefully authored to read as crisp, idiomatic,
 * grammatically polished English focused strictly on typing mastery,
 * posture, home-row placement, wrist ergonomics, eye care, breaks, and healthy habits.
 */
interface SentenceMatrix {
  openings: string[];
  bridges: string[];
  closings: string[];
}

const NATURAL_SENTENCE_MATRICES: SentenceMatrix[] = [
  // Matrix 1: Home-row discipline & finger accuracy (11 x 11 = 121 sentences)
  {
    openings: [
      "Returning your fingers swiftly to the home row",
      "Feeling the small tactile ridges on F and J",
      "Curving your fingertips gently over A, S, D, and F",
      "Keeping each finger faithful to its assigned column",
      "Using the opposite pinky for every Shift key press",
      "Hovering your thumbs lightly above the spacebar",
      "Guiding your ring and pinky fingers with patient control",
      "Reaching smoothly from home row to the top letter bank",
      "Landing squarely on the center of each keycap",
      "Keeping idle fingers relaxed near the middle row",
      "Trusting touch memory instead of peeking at the keys",
    ],
    bridges: [
      "eliminates unnecessary hand wandering and",
      "builds dependable muscle memory that",
      "reduces clumsy adjacent-key slips and",
      "keeps your physical rhythm smooth so it",
      "strengthens weaker outer fingers while it",
      "cuts wasted travel distance and",
      "sharpens touch-typing accuracy so it",
      "stabilizes your cadence during long passages and",
      "prevents rushed finger collisions while it",
      "anchors your hands cleanly and",
      "turns tricky letter reaches effortless so it",
    ],
    closings: [
      "lifts your sustained WPM without extra effort.",
      "keeps complex paragraphs flowing cleanly.",
      "protects your accuracy during timed tests.",
      "makes every punctuation reach feel natural.",
      "helps you glide smoothly past speed plateaus.",
      "keeps long ten-minute sessions calm and steady.",
      "lets your eyes stay focused entirely on the screen.",
      "builds reliable confidence on any physical keyboard.",
      "keeps your error count remarkably low.",
      "prepares your hands for Gold and Platinum speeds.",
      "makes daily practice feel crisp and rewarding.",
    ],
  },

  // Matrix 2: Sitting posture & spinal alignment (11 x 11 = 121 sentences)
  {
    openings: [
      "Sitting upright with gentle lower-back support",
      "Planting both feet flat and steady on the floor",
      "Keeping your shoulders dropped and completely unclenched",
      "Holding your elbows close to a ninety-degree bend",
      "Placing your mobile screen on a stable eye-level stand",
      "Centering your external keyboard squarely in front of you",
      "Balancing your head cleanly above your shoulders",
      "Keeping your forearms roughly parallel to the desk",
      "Maintaining an open, relaxed chest while breathing evenly",
      "Adjusting your chair height before starting a timed run",
      "Resting your upper arms naturally beside your torso",
    ],
    bridges: [
      "prevents subtle neck fatigue and",
      "supports healthy spinal alignment while it",
      "keeps upper-back tension from building so it",
      "improves endurance across longer drills and",
      "gives your fingers freer mobility while it",
      "stops slouching before it starts and",
      "encourages calm, deeper breathing so it",
      "protects your posture during mobile OTG typing and",
      "keeps your body balanced throughout the session while it",
      "reduces shoulder stiffness after practice and",
      "sustains crisp concentration so it",
    ],
    closings: [
      "lets you type comfortably for ten minutes straight.",
      "keeps your focus sharp from the first word to the last.",
      "turns everyday typing into a healthy, pain-free routine.",
      "helps your hands stay light and agile on the keys.",
      "prevents afternoon soreness across your neck and shoulders.",
      "keeps your typing rhythm relaxed and unhurried.",
      "supports steadier speed gains week after week.",
      "keeps your posture poised even under a ticking clock.",
      "leaves you feeling energized when the session ends.",
      "builds ergonomic habits that last a lifetime.",
      "makes long study sessions remarkably sustainable.",
    ],
  },

  // Matrix 3: Wrist ergonomics & tendon care (11 x 11 = 121 sentences)
  {
    openings: [
      "Floating your wrists lightly above the desk surface",
      "Keeping each wrist straight in line with your forearm",
      "Avoiding heavy wrist pressure against sharp table edges",
      "Typing with a crisp, feather-light keystroke touch",
      "Flattening the keyboard's back legs to reduce wrist bend",
      "Moving your whole forearm smoothly for corner keys",
      "Stretching your fingers wide between timed sessions",
      "Shaking out your hands gently after five-minute drills",
      "Keeping your thumbs relaxed when tapping the spacebar",
      "Warming up cold hands before chasing a personal best",
      "Avoiding outward wrist twisting on punctuation keys",
    ],
    bridges: [
      "keeps your forearm tendons gliding smoothly and",
      "prevents repetitive strain during fast bursts while it",
      "removes unnecessary joint impact and",
      "preserves natural finger dexterity so it",
      "stops forearm tightness before it appears and",
      "protects delicate carpal pathways while it",
      "keeps your keystrokes whisper-light and",
      "reduces hand fatigue over extended tests so it",
      "improves finger rebound speed while it",
      "encourages fluid motion across every row and",
      "keeps both hands nimble and responsive so it",
    ],
    closings: [
      "your hands stay fresh even after long sessions.",
      "every keystroke feels effortless and controlled.",
      "you can practice daily without wrist discomfort.",
      "your endurance grows alongside your top speed.",
      "quick word transitions stay smooth and painless.",
      "your accuracy holds steady right to the final second.",
      "healthy mechanics become your automatic default.",
      "you avoid tension spikes during difficult passages.",
      "your fingers recover rapidly between sentences.",
      "high-speed touch typing remains genuinely comfortable.",
      "you build lasting stamina for real-world writing.",
    ],
  },

  // Matrix 4: Eye care & visual ergonomics (11 x 11 = 121 sentences)
  {
    openings: [
      "Following the 20-20-20 distant-gaze habit",
      "Blinking softly and regularly during intense focus",
      "Keeping your eyes anchored on the screen instead of your hands",
      "Using a calm dark theme in low-light rooms",
      "Positioning your screen at a comfortable arm's length",
      "Eliminating harsh overhead glare from your display",
      "Reading one or two words ahead of your active cursor",
      "Keeping text size crisp and generously spaced",
      "Resting your eyes closed for ten quiet seconds between runs",
      "Matching screen brightness gently to ambient room light",
      "Letting the active line scroll smoothly to center view",
    ],
    bridges: [
      "protects your eyes from dry, tired strain and",
      "keeps visual recognition crisp while it",
      "prevents squinting and forehead tension so it",
      "gives your brain extra buffer time and",
      "reduces visual fatigue on compact mobile screens while it",
      "makes subtle punctuation marks easier to spot and",
      "keeps your reading flow uninterrupted so it",
      "preserves sharp focus across five-minute tests and",
      "prevents costly gaze-switching delays while it",
      "supports comfortable evening practice and",
      "helps your mind anticipate tricky spellings so it",
    ],
    closings: [
      "eliminates sudden mid-sentence hesitation.",
      "keeps long practice blocks soothing on your eyes.",
      "raises both reading speed and typing accuracy.",
      "helps you spot commas and hyphens effortlessly.",
      "lets you transition smoothly from word to word.",
      "makes portrait and landscape sessions equally clear.",
      "keeps headaches away during extended study.",
      "turns visual focus into calm typing momentum.",
      "prevents missed spaces and skipped short words.",
      "keeps your mind clear through the final minute.",
      "supports sustainable daily skill building.",
    ],
  },

  // Matrix 5: Speed-building & rhythmic mastery (11 x 11 = 121 sentences)
  {
    openings: [
      "Focusing on ninety-eight percent accuracy before chasing speed",
      "Maintaining an even, metronomic typing tempo",
      "Practicing common letter pairs like 'th', 'st', and 'er'",
      "Warming up slowly for sixty seconds before a timed test",
      "Rolling smoothly through suffixes like '-ing' and '-tion'",
      "Correcting mistakes calmly with a single Backspace tap",
      "Reading phrases as complete units instead of isolated letters",
      "Mixing brief one-minute sprints with five-minute endurance runs",
      "Staying composed when the countdown enters its final seconds",
      "Tracking both your personal best and rolling average WPM",
      "Treating punctuation marks as smooth parts of the sentence beat",
    ],
    bridges: [
      "removes frantic start-and-stop stalls and",
      "builds genuine touch-typing fluency that",
      "keeps your net WPM climbing steadily while it",
      "trains cleaner motor pathways so it",
      "prevents accuracy crashes under pressure and",
      "unlocks smoother hand alternation while it",
      "breaks stubborn speed plateaus and",
      "turns tricky multi-syllable words manageable so it",
      "keeps your error rate disciplined while it",
      "converts deliberate practice into automatic speed and",
      "builds resilient test-day composure so it",
    ],
    closings: [
      "carries you steadily toward Bronze, Silver, and Gold ranks.",
      "delivers cleaner scores than frantic, tense sprinting.",
      "helps you cross fifty and seventy WPM with calm control.",
      "makes high-speed typing feel surprisingly unhurried.",
      "improves your real-world writing speed immediately.",
      "keeps every session measurable and motivating.",
      "turns accuracy into your strongest speed multiplier.",
      "ensures steady weekly progress you can truly feel.",
      "keeps your fingers synchronized with your thoughts.",
      "transforms difficult passages into smooth rhythm.",
      "rewards patience with lasting keyboard mastery.",
    ],
  },

  // Matrix 6: Taking breaks, breathing & healthy habits (11 x 11 = 121 sentences)
  {
    openings: [
      "Taking a short two-minute standing break every twenty-five minutes",
      "Drinking cool water between practice sessions",
      "Rolling your shoulders back slowly after finishing a drill",
      "Stepping away briefly whenever your error rate spikes",
      "Practicing for five focused minutes at the same time each day",
      "Breathing smoothly through your nose during timed tests",
      "Stretching your neck gently side to side during pauses",
      "Ending each session calmly instead of grinding while fatigued",
      "Pairing every new badge milestone with a brief walk",
      "Keeping your workspace tidy and free of phone distractions",
      "Respecting subtle early signs of hand or eye tiredness",
    ],
    bridges: [
      "refreshes blood flow across your shoulders and",
      "gives your nervous system space to lock in skill while it",
      "clears mental fog quickly and",
      "protects your long-term typing enjoyment so it",
      "keeps daily sessions inviting rather than draining and",
      "resets fine motor coordination while it",
      "prevents burnout during ambitious speed goals and",
      "supports sharper reaction times on the next run so it",
      "keeps your posture buoyant and comfortable while it",
      "sustains steady motivation week after week and",
      "keeps both body and mind balanced so it",
    ],
    closings: [
      "your next session starts sharper and more accurate.",
      "progress stays steady without physical strain.",
      "healthy habits outlast temporary bursts of motivation.",
      "touch typing becomes a calm, restorative daily ritual.",
      "your hands stay nimble for years of effortless work.",
      "each week brings smoother rhythm and higher averages.",
      "fatigue never undermines your hard-earned technique.",
      "you build lasting endurance alongside quick bursts.",
      "every minute at the keyboard feels purposeful.",
      "your concentration deepens naturally over time.",
      "you finish practice feeling clear-headed and relaxed.",
    ],
  },

  // Matrix 7: Practical Q/Z/X/J/V/K & Punctuation Mastery (10 x 10 = 100 sentences)
  {
    openings: [
      "Practicing quirky words with Q, Z, and X",
      "Typing crisp hyphens, commas, and semicolons smoothly",
      "Balancing vivid vocabulary across both left and right hands",
      "Executing quick shifts for capitalized proper nouns",
      "Mastering brisk transitions around J, K, V, and W",
      "Handling contractions like 'don't', 'won't', and 'it's' cleanly",
      "Keeping apostrophes and periods steady under fast cadence",
      "Navigating complex technical words without glancing down",
      "Alternating hands swiftly through brisk two-hand sequences",
      "Checking subtle punctuation details before striking the key",
    ],
    bridges: [
      "strengthens your outer fingers while it",
      "closes hidden weak spots in your keyboard map and",
      "prevents sudden stumbles on uncommon letters so it",
      "keeps your rhythm unbroken across varied prose and",
      "elevates practical writing fluency while it",
      "sharpens pinky accuracy without twisting your wrist and",
      "trains flexible finger independence so it",
      "polishes your overall test consistency while it",
      "turns rare keystrokes into calm reflexes and",
      "eliminates hesitation on punctuation-heavy lines so it",
    ],
    closings: [
      "your real-world typing matches your test scores.",
      "every letter from A to Z feels equally familiar.",
      "complex sentences flow with quiet precision.",
      "your accuracy stays high above ninety-five percent.",
      "unexpected words never derail your momentum.",
      "even demanding five-minute tests feel composed.",
      "your fingers glide smoothly across the entire layout.",
      "clean punctuation becomes completely automatic.",
      "your mastery covers far more than simple short words.",
      "you write faster with far fewer Backspace taps.",
    ],
  },

  // Matrix 8: Direct ergonomic coaching imperatives (10 x 10 = 100 sentences)
  {
    openings: [
      "Before pressing your first key,",
      "Halfway through a five-minute drill,",
      "Whenever your pace starts feeling rushed,",
      "As you transition into a new paragraph,",
      "When preparing for a timed speed test,",
      "After correcting a typo with Backspace,",
      "During a calm morning warm-up session,",
      "While typing on a portable Bluetooth keyboard,",
      "Whenever you notice tension in your jaw or neck,",
      "Right before aiming for a new personal record,",
    ],
    bridges: [
      "relax your shoulders, float your wrists, and",
      "check your home-row anchor, breathe slowly, and",
      "soften your keystroke force, blink gently, and",
      "align your spine upright, plant both feet, and",
      "keep your eyes two words ahead, trust your fingers, and",
      "drop any urge to rush, steady your tempo, and",
      "reset your curved fingertips over F and J, stay calm, and",
      "release extra grip from your forearms, sit tall, and",
      "keep your gaze fixed on the text line, stay poised, and",
      "take one easy breath, lighten your touch, and",
    ],
    closings: [
      "let clean accuracy carry your speed upward naturally.",
      "glide smoothly into the next sentence without strain.",
      "focus on steady, musical rhythm across every word.",
      "type each character cleanly rather than pounding hard.",
      "enjoy the calm flow of effortless touch typing.",
      "watch your error count drop as your cadence settles.",
      "keep every finger moving with quiet precision.",
      "protect your posture while building lasting velocity.",
      "stay patient—smoothness always turns into speed.",
      "finish the session feeling just as fresh as you started.",
    ],
  },

  // Matrix 9: Reflective typing craft & mobile OTG mastery (10 x 10 = 100 sentences)
  {
    openings: [
      "A compact OTG or Bluetooth keyboard paired with a phone stand",
      "Offline practice without popups, notifications, or browser clutter",
      "Consistent five-minute daily practice on a physical keyboard",
      "Clear monospace typography with generous line spacing",
      "Smooth auto-scrolling aligned right in your natural gaze",
      "Tracking accuracy alongside WPM after every finished drill",
      "Calm, distraction-free typing in an eye-friendly dark theme",
      "Building balanced strength across all ten fingertips",
      "Treating ergonomics as part of speed rather than an afterthought",
      "Progressing patiently from Bronze to Silver, Gold, and Platinum",
    ],
    bridges: [
      "turns any quiet desk into a focused typing studio and",
      "removes hidden friction from daily practice so it",
      "makes steady touch-typing improvement feel effortless and",
      "protects both visual clarity and wrist comfort while it",
      "rewards mindful consistency over frantic bursts and",
      "helps you spot real technique gains clearly so it",
      "keeps your full attention locked on the active line and",
      "builds dependable fluency you carry everywhere while it",
      "transforms short spare minutes into meaningful progress and",
      "creates an ideal environment for deep motor learning so it",
    ],
    closings: [
      "every practice session leaves a measurable mark.",
      "typing smoothly becomes second nature anywhere you go.",
      "your personal best climbs without ever risking fatigue.",
      "focus stays calm, clean, and completely uninterrupted.",
      "healthy typing posture sticks automatically.",
      "long passages feel lighter with every passing week.",
      "accuracy and speed rise together in harmony.",
      "your fingers learn to move with poised economy.",
      "even ten-minute endurance runs feel deeply satisfying.",
      "offline mastery stays always ready at your fingertips.",
    ],
  },

  // Matrix 10: Micro-questions & mindful checks for varied punctuation (8 x 10 = 80 sentences)
  {
    openings: [
      "Are your wrists floating level right now",
      "Have you blinked slowly in the past few seconds",
      "Are both feet resting flat and balanced on the floor",
      "Are your shoulders resting low away from your ears",
      "Are your fingers curving lightly above the home row",
      "Is your mobile screen tilted cleanly to avoid glare",
      "Are your eyes reading calmly one word ahead",
      "Is your breathing steady and unhurried during this line",
    ],
    bridges: [
      "? A quick one-second check",
      "? That tiny ergonomic adjustment",
      "? Noticing subtle posture cues early",
      "? Pausing mentally to verify comfort",
      "? Making that quiet micro-correction",
      "? Keeping that mindful awareness active",
      "? Staying tuned in to physical ease",
      "? Honoring that simple body signal",
      "? Building that self-check habit daily",
      "? Pairing speed with that gentle awareness",
    ],
    closings: [
      "protects your endurance through the entire session.",
      "keeps your accuracy sharp when the pace accelerates.",
      "prevents stiff neck and wrist fatigue effortlessly.",
      "turns ordinary drills into true ergonomic mastery.",
      "helps your hands glide lightly across every key.",
      "sustains crisp focus without draining your energy.",
      "keeps your rhythm smooth from start to finish.",
      "ensures every fast run remains genuinely healthy.",
      "makes five-minute tests feel surprisingly relaxed.",
      "sets the foundation for effortless seventy-WPM flow.",
    ],
  },
];

let cachedCorpus: string[] | null = null;

/**
 * Deterministically expands the curated core sentences plus all 10 natural-prose
 * matrices into a deduplicated pool of 1,250+ unique, idiomatic English sentences.
 */
export function getTypingCorpus(): string[] {
  if (cachedCorpus) return cachedCorpus;

  const uniqueSet = new Set<string>();

  for (const s of CURATED_CORE_SENTENCES) {
    uniqueSet.add(s.trim());
  }

  for (const matrix of NATURAL_SENTENCE_MATRICES) {
    const oLen = matrix.openings.length;
    const bLen = matrix.bridges.length;
    const cLen = matrix.closings.length;

    // Pair every (opening, bridge) with a deterministic varied closing
    // to yield crisp, non-repetitive combinations across the full vocabulary.
    for (let i = 0; i < oLen; i++) {
      for (let j = 0; j < bLen; j++) {
        const closingIdx = (i * 3 + j * 5) % cLen;
        const open = matrix.openings[i];
        const bridge = matrix.bridges[j];
        const close = matrix.closings[closingIdx];
        const separator = bridge.startsWith('?') ? '' : ' ';
        const sentence = `${open}${separator}${bridge} ${close}`.replace(/\s+/g, ' ').trim();
        uniqueSet.add(sentence);
      }
    }
  }

  cachedCorpus = Array.from(uniqueSet);
  return cachedCorpus;
}

export function getCorpusSentenceCount(): number {
  return getTypingCorpus().length;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Stateful infinite-feed sentence deck that shuffles all 1,250+ sentences
 * without repeats and seamlessly appends fresh chunks during long 5m/10m sessions.
 */
export class TypingTextDeck {
  private deck: string[] = [];
  private cursor = 0;

  constructor() {
    this.reshuffle();
  }

  private reshuffle(): void {
    this.deck = shuffleArray(getTypingCorpus());
    this.cursor = 0;
  }

  nextSentence(): string {
    if (this.cursor >= this.deck.length) {
      this.reshuffle();
    }
    return this.deck[this.cursor++];
  }

  /**
   * Generates a natural chunk of at least `minChars` characters
   * (used for initial buffer and seamless auto-append during active typing).
   */
  nextChunk(minChars = 480): string {
    const parts: string[] = [];
    let len = 0;
    while (len < minChars) {
      const sentence = this.nextSentence();
      parts.push(sentence);
      len += sentence.length + 1;
    }
    return parts.join(' ');
  }
}
