import json
import os
from flask import Flask, render_template, redirect, url_for, Response, request, jsonify

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-change-in-production")
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 31536000

HERO_IMAGE = "static/images/forest-hero.jpg"
RATINGS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ratings_store.json")

SAGA_PARTS = {
    "twilight": {
        "slug": "twilight",
        "nav_label": "Twilight",
        "part_label": "PART I • 2008",
        "year": "2008",
        "runtime": "122 min",
        "director": "Catherine Hardwicke",
        "setting": "Forks & La Push, Washington",
        "soundtrack": "Supermassive Black Hole — Muse",
        "title": "Twilight",
        "color": "#5b9bd5",
        "tagline": "When you can live forever, what do you live for?",
        "short_story": (
            "Bella Swan moves to rainy Forks, Washington, and is drawn to Edward Cullen, "
            "a pale, enigmatic classmate hiding a dangerous secret. When a nomadic tracker "
            "named James targets Bella, the Cullen family steps in to protect her."
        ),
        "moments": [
            "The biology class encounter and the icy parking-lot van rescue",
            "Edward revealing his true nature beneath the evergreens of Forks",
            "Vampire baseball played under rolling Olympic Peninsula thunder",
            "The high-stakes confrontation with James inside the ballet studio",
        ],
        "image": "static/images/movie-twilight.jpg",
    },
    "new-moon": {
        "slug": "new-moon",
        "nav_label": "New Moon",
        "part_label": "PART II • 2009",
        "year": "2009",
        "runtime": "130 min",
        "director": "Chris Weitz",
        "setting": "Forks, La Push & Volterra, Italy",
        "soundtrack": "Possibility — Lykke Li",
        "title": "The Twilight Saga: New Moon",
        "color": "#c9a654",
        "tagline": "The next chapter begins.",
        "short_story": (
            "After Edward leaves Forks believing Bella is safer apart from him, she falls into "
            "deep grief until Jacob Black draws her back toward life—revealing the Quileute "
            "wolf pack before Bella rushes to Volterra to save Edward."
        ),
        "moments": [
            "The passing seasons in Bella's bedroom after Edward departs Forks",
            "Jacob's transformation and the revelation of the Quileute wolf pack",
            "Bella's cliff dive off the stormy coastline of La Push",
            "Racing through crimson-cloaked crowds in Volterra before the clock strikes noon",
        ],
        "image": "static/images/movie-new-moon.jpg",
    },
    "eclipse": {
        "slug": "eclipse",
        "nav_label": "Eclipse",
        "part_label": "PART III • 2010",
        "year": "2010",
        "runtime": "124 min",
        "director": "David Slade",
        "setting": "Forks, Seattle & Mountain Clearing",
        "soundtrack": "Neutron Star Collision — Muse",
        "title": "The Twilight Saga: Eclipse",
        "color": "#c84646",
        "tagline": "It all begins... with a choice.",
        "short_story": (
            "As mysterious attacks strike Seattle, Victoria raises an army of newborn vampires "
            "to hunt Bella. The Cullens and the Quileute wolves form an uneasy truce to defend "
            "Forks while Bella faces her deepest choice."
        ),
        "moments": [
            "Jasper training the Cullens and the Quileute pack to fight newborns together",
            "The snowbound mountain tent night between Edward, Bella, and Jacob",
            "The fierce clearing battle against Riley and the newborn army",
            "Edward and Seth's mountain-ridge showdown with Victoria",
        ],
        "image": "static/images/movie-eclipse.jpg",
    },
    "breaking-dawn-1": {
        "slug": "breaking-dawn-1",
        "nav_label": "Breaking Dawn 1",
        "part_label": "PART IV • 2011",
        "year": "2011",
        "runtime": "117 min",
        "director": "Bill Condon",
        "setting": "Forks & Isle Esme, Brazil",
        "soundtrack": "A Thousand Years — Christina Perri",
        "title": "The Twilight Saga: Breaking Dawn – Part 1",
        "color": "#dfa145",
        "tagline": "Forever is only the beginning.",
        "short_story": (
            "Bella and Edward marry and travel to Isle Esme, where an unexpected pregnancy "
            "begins. The rapid growth of their child Renesmee pushes Bella to the brink until "
            "Edward's venom transforms her."
        ),
        "moments": [
            "The candlelit woodland wedding surrounded by family and friends",
            "The moonlit honeymoon on the shores of Isle Esme",
            "Jacob breaking away from Sam's pack to protect the Cullen house",
            "Renesmee's birth and Bella's eyes opening crimson for the first time",
        ],
        "image": "static/images/movie-breaking-dawn-1.jpg",
    },
    "breaking-dawn-2": {
        "slug": "breaking-dawn-2",
        "nav_label": "Breaking Dawn 2",
        "part_label": "PART V • 2012",
        "year": "2012",
        "runtime": "115 min",
        "director": "Bill Condon",
        "setting": "Forks & Snowbound Clearing",
        "soundtrack": "A Thousand Years (Part 2) — Christina Perri",
        "title": "The Twilight Saga: Breaking Dawn – Part 2",
        "color": "#a81c1c",
        "tagline": "The epic finale that will live forever.",
        "short_story": (
            "Awakening as a newborn vampire with a mental shield, Bella joins the Cullens in "
            "gathering vampire witnesses across the globe to stand against Aro and the Volturi "
            "in a high-stakes confrontation."
        ),
        "moments": [
            "Bella's first hunt and discovering her extraordinary mental shield",
            "Vampire witnesses arriving in Forks from every corner of the world",
            "Alice's shattering battle vision on the frozen snowfield",
            "Bella lifting her shield so Edward can finally read her mind",
        ],
        "image": "static/images/movie-breaking-dawn-2.jpg",
    },
}

PART_ORDER = list(SAGA_PARTS.keys())

SLUG_ALIASES = {
    "new_moon": "new-moon",
    "breaking_dawn_1": "breaking-dawn-1",
    "breaking_dawn_2": "breaking-dawn-2",
    "breaking-dawn-part-1": "breaking-dawn-1",
    "breaking-dawn-part-2": "breaking-dawn-2",
}

QUILEUTE_WOLVES = [
    {
        "id": "wolf-jacob",
        "name": "Jacob Black",
        "rank": "True Alpha • Black Pack",
        "fur_color": "Russet Brown Wolf",
        "actor": "Taylor Lautner",
        "quote": "I'm not gonna let anyone hurt you.",
        "summary": (
            "Heir to Ephraim Black's Alpha bloodline, Jacob breaks away from Sam's pack to "
            "defend Bella, Renesmee, and the Cullen sanctuary."
        ),
        "details": "Fastest runner in the pack with immense stamina, fiercely loyal to his friends and imprinted on Renesmee.",
        "image": "static/images/wolf-jacob.jpg",
    },
    {
        "id": "wolf-sam",
        "name": "Sam Uley",
        "rank": "Alpha • Uley Pack",
        "fur_color": "Pure Black Wolf",
        "actor": "Chaske Spencer",
        "quote": "We protect the tribe. That's what we do.",
        "summary": (
            "The first Quileute of his generation to phase, Sam stepped up alone to master the "
            "ancient transformation and lead the pack with discipline."
        ),
        "details": "Commanding, strategic, and deeply devoted to his imprint Emily Young, Sam enforces the treaty line with iron resolve.",
        "image": "static/images/wolf-sam.jpg",
    },
    {
        "id": "wolf-seth",
        "name": "Seth Clearwater",
        "rank": "Scout • Black Pack",
        "fur_color": "Sandy-Tan Wolf",
        "actor": "Booboo Stewart",
        "quote": "I've got your back.",
        "summary": (
            "Young, optimistic, and completely free of old grudges, Seth is the bridge between "
            "the Quileute wolves and the Cullen family."
        ),
        "details": "He fights alongside Edward on the mountain ridge in Eclipse and stands loyally beside Jacob and Leah.",
        "image": "static/images/wolf-seth.jpg",
    },
    {
        "id": "wolf-leah",
        "name": "Leah Clearwater",
        "rank": "Beta • Black Pack",
        "fur_color": "Small Light-Gray Wolf",
        "actor": "Julia Jones",
        "quote": "I'm the only female wolf in Quileute history.",
        "summary": (
            "Fierce, sharp-tongued, and unbroken, Leah is the first and only known female "
            "shape-shifter in the Quileute tribe."
        ),
        "details": "Fastest and most agile of the wolves, she joins Jacob's pack to protect her younger brother Seth and reclaim her independence.",
        "image": "static/images/wolf-leah.jpg",
    },
    {
        "id": "wolf-paul",
        "name": "Paul Lahote",
        "rank": "Enforcer • Uley Pack",
        "fur_color": "Dark Silver-Gray Wolf",
        "actor": "Alex Meraz",
        "quote": "Try me.",
        "summary": (
            "Hot-tempered and fearless in battle, Paul is one of the fiercest fighters in "
            "Sam Uley's pack."
        ),
        "details": "Though quick to phase in anger, his fierce energy softens after he imprints on Jacob's older sister, Rachel Black.",
        "image": "static/images/wolf-paul.jpg",
    },
    {
        "id": "wolf-embry",
        "name": "Embry Call",
        "rank": "Tracker • Black Pack",
        "fur_color": "Gray Wolf with Dark Patches",
        "actor": "Kiowa Gordon",
        "quote": "Looks like we're in this together.",
        "summary": (
            "One of Jacob's closest childhood friends from La Push, Embry phased shortly before "
            "Jacob and helped guide him into pack life."
        ),
        "details": "Calm, loyal, and observant, he patrols the rainy borders of the Olympic Peninsula without hesitation.",
        "image": "static/images/wolf-embry.jpg",
    },
    {
        "id": "wolf-quil",
        "name": "Quil Ateara V",
        "rank": "Protector • Black Pack",
        "fur_color": "Chocolate-Brown Wolf",
        "actor": "Tyson Houseman",
        "quote": "I finally made the team!",
        "summary": (
            "Warm-hearted and full of humor, Quil actually looked forward to phasing so he "
            "could reunite with his best friends Jacob and Embry."
        ),
        "details": "Deeply kind and dependable, he brings levity to the pack even during the darkest battles.",
        "image": "static/images/wolf-quil.jpg",
    },
    {
        "id": "wolf-jared",
        "name": "Jared Cameron",
        "rank": "Beta • Uley Pack",
        "fur_color": "Medium Brown Wolf",
        "actor": "Bronson Pelletier",
        "quote": "Once you phase, everything changes.",
        "summary": (
            "The second Quileute to phase after Sam Uley, Jared serves as Sam's steady right-hand "
            "fighter and patrol leader."
        ),
        "details": "Imprinted on his classmate Kim Connweller, Jared balances sharp instincts in combat with easygoing pack camaraderie.",
        "image": "static/images/wolf-jared.jpg",
    },
]

CHARACTERS = [
    # Olympic Coven
    {
        "id": "edward",
        "name": "Edward Cullen",
        "faction": "coven",
        "group_label": "Olympic Coven",
        "actor": "Robert Pattinson",
        "gift": "Telepathy",
        "quote": "You are my life now.",
        "summary": (
            "Born Edward Anthony Masen on June 20, 1901 in Chicago and turned at age 17 "
            "during the 1918 influenza pandemic, Edward follows Carlisle's compassionate 'vegetarian' path."
        ),
        "details": "He reads nearby thoughts—except Bella's—and acts as a devoted protector and pianist.",
        "image": "static/images/char-edward.jpg",
    },
    {
        "id": "bella",
        "name": "Bella Swan",
        "faction": "coven",
        "group_label": "Olympic Coven • Shield-Bearer",
        "actor": "Kristen Stewart",
        "gift": "Mental Shield",
        "quote": "About three things I was absolutely positive. First, Edward was a vampire.",
        "summary": (
            "Fiercely devoted and observant, Bella starts as a quiet human outsider in Forks "
            "and becomes a central anchor of the Cullen family."
        ),
        "details": "Her mind resists psychic vampire powers from the start and expands into a wide protective shield after her transformation.",
        "image": "static/images/char-bella.jpg",
    },
    # Bella's Parents (Father first, then Mother)
    {
        "id": "charlie",
        "name": "Charlie Swan",
        "faction": "forks",
        "group_label": "Bella's Father • Forks Police Chief",
        "actor": "Billy Burke",
        "gift": "Steadfast Human Heart",
        "quote": "I've got pepper spray in my glove box.",
        "summary": (
            "The quiet, devoted Chief of Police in Forks and Bella's father, Charlie grounds "
            "the supernatural saga with dry humor and genuine warmth."
        ),
        "details": "Though he never asks for the full supernatural truth, he accepts what matters most: keeping his daughter in his life.",
        "image": "static/images/char-charlie.jpg",
    },
    {
        "id": "renee",
        "name": "Renée Dwyer",
        "faction": "forks",
        "group_label": "Bella's Mother • Phoenix & Jacksonville",
        "actor": "Sarah Clarke",
        "gift": "Warm, Free-Spirited Heart",
        "quote": "He's the one, isn't he?",
        "summary": (
            "Bella's loving, spontaneous mother who raised her in sunny Phoenix before marrying "
            "minor-league baseball player Phil Dwyer."
        ),
        "details": "Perceptive about people's feelings, Renée immediately notices the magnetic bond between Bella and Edward.",
        "image": "static/images/char-renee.jpg",
    },
    {
        "id": "alice",
        "name": "Alice Cullen",
        "faction": "coven",
        "group_label": "Olympic Coven",
        "actor": "Ashley Greene",
        "gift": "Precognition",
        "quote": "I'm seeing things, and they're not always set in stone.",
        "summary": (
            "Energetic, stylish, and intuitive, Alice acts as the Cullens' early-warning radar "
            "and strategist."
        ),
        "details": "Her visions shift whenever someone makes a new choice, and she cannot see hybrids like Renesmee.",
        "image": "static/images/char-alice.jpg",
    },
    {
        "id": "carlisle",
        "name": "Carlisle Cullen",
        "faction": "coven",
        "group_label": "Olympic Coven Founder",
        "actor": "Peter Facinelli",
        "gift": "Unmatched Self-Control & Compassion",
        "quote": "I've seen a lot of things, Edward. But I've never seen anything like this.",
        "summary": (
            "A centuries-old doctor who values human life above all else and builds a chosen "
            "family around ethics and care."
        ),
        "details": "He works in hospitals without losing control and mentors every member of the Cullen household.",
        "image": "static/images/char-carlisle.jpg",
    },
    {
        "id": "jasper",
        "name": "Jasper Hale",
        "faction": "coven",
        "group_label": "Olympic Coven",
        "actor": "Jackson Rathbone",
        "gift": "Pathokinesis (Emotion Control)",
        "quote": "Never lose focus. One thing you never turn your back on is a newborn.",
        "summary": (
            "A former Confederate major with deep battlefield experience, Jasper is the Cullens' "
            "tactical master in combat against newborn armies."
        ),
        "details": "He can sense and manipulate the emotional atmosphere around him while quietly battling his own thirst.",
        "image": "static/images/char-jasper.jpg",
    },
    {
        "id": "rosalie",
        "name": "Rosalie Hale",
        "faction": "coven",
        "group_label": "Olympic Coven",
        "actor": "Nikki Reed",
        "gift": "Fierce Resolve & Craftsmanship",
        "quote": "My life was going to be perfect. I had beauty, wealth, and a future.",
        "summary": (
            "Fiercely protective of her family's secrecy, Rosalie treasures the human life she lost "
            "and later becomes Renesmee's most devoted guardian."
        ),
        "details": "Known for her sharp wit, mechanical mastery with cars, and unwavering loyalty to Emmett.",
        "image": "static/images/char-rosalie.jpg",
    },
    {
        "id": "emmett",
        "name": "Emmett Cullen",
        "faction": "coven",
        "group_label": "Olympic Coven",
        "actor": "Kellan Lutz",
        "gift": "Immense Physical Strength",
        "quote": "I love a good fight.",
        "summary": (
            "Playful, fearless, and the powerhouse of the Cullen household, Emmett brings humor "
            "and unstoppable strength to every battle."
        ),
        "details": "Saved by Rosalie after a bear attack in 1935, he is the first to welcome any challenge—including Thunderball.",
        "image": "static/images/char-emmett.jpg",
    },
    {
        "id": "esme",
        "name": "Esme Cullen",
        "faction": "coven",
        "group_label": "Olympic Coven Matriarch",
        "actor": "Elizabeth Reaser",
        "gift": "Passionate Love & Sanctuary",
        "quote": "We're glad you're here, Bella.",
        "summary": (
            "The warm heart of the Cullen family and a gifted architect, Esme turns every house "
            "they inhabit into a genuine home."
        ),
        "details": "Her fierce maternal instinct welcomes Bella immediately and anchors the entire coven.",
        "image": "static/images/char-esme.jpg",
    },
    {
        "id": "renesmee",
        "name": "Renesmee Cullen",
        "faction": "coven",
        "group_label": "Olympic Coven • Hybrid",
        "actor": "Mackenzie Foy",
        "gift": "Tactile Thought Projection",
        "quote": "I'll show you.",
        "summary": (
            "The half-human, half-vampire daughter of Edward and Bella whose rapid growth and "
            "rare nature unite covens around the world."
        ),
        "details": "By placing her hand on someone's cheek, she projects vivid memories directly into their mind—the exact opposite of Edward's gift.",
        "image": "static/images/char-renesmee.jpg",
    },
    # Full Quileute Wolf Pack (All 8 inside Characters too!)
    {
        "id": "jacob",
        "name": "Jacob Black",
        "faction": "pack",
        "group_label": "Quileute Wolf Pack • Alpha",
        "actor": "Taylor Lautner",
        "gift": "Alpha Shape-Shifter",
        "quote": "It's always been you, Bella. It will always be you.",
        "summary": (
            "A loyal Quileute teenager from La Push whose bloodline carries the ancient "
            "spirit-warrior legacy of the wolf pack."
        ),
        "details": "He transforms into a massive russet wolf, shares pack telepathy, and later imprints on Renesmee.",
        "image": "static/images/char-jacob.jpg",
    },
    {
        "id": "sam",
        "name": "Sam Uley",
        "faction": "pack",
        "group_label": "Quileute Wolf Pack • Alpha",
        "actor": "Chaske Spencer",
        "gift": "Pure Black Wolf • Pack Leader",
        "quote": "We protect the tribe. That's what we do.",
        "summary": (
            "The first Quileute of his generation to phase, Sam leads the Uley Pack with "
            "commanding discipline and protects the treaty line."
        ),
        "details": "Deeply devoted to his imprint Emily Young, Sam carries the responsibility of uniting the tribe's protectors.",
        "image": "static/images/wolf-sam.jpg",
    },
    {
        "id": "seth",
        "name": "Seth Clearwater",
        "faction": "pack",
        "group_label": "Quileute Wolf Pack • Scout",
        "actor": "Booboo Stewart",
        "gift": "Sandy-Tan Wolf • Swift Scout",
        "quote": "I've got your back.",
        "summary": (
            "Young, optimistic, and completely free of old grudges, Seth becomes a trusted ally "
            "to both Edward Cullen and Jacob Black."
        ),
        "details": "He fights beside Edward on the mountain ridge in Eclipse and stands loyally with Jacob's pack.",
        "image": "static/images/wolf-seth.jpg",
    },
    {
        "id": "leah",
        "name": "Leah Clearwater",
        "faction": "pack",
        "group_label": "Quileute Wolf Pack • Beta",
        "actor": "Julia Jones",
        "gift": "Light-Gray Wolf • Fastest Runner",
        "quote": "I'm the only female wolf in Quileute history.",
        "summary": (
            "Fierce, sharp-tongued, and unbroken, Leah is the first and only known female "
            "shape-shifter in the Quileute tribe."
        ),
        "details": "Fastest and most agile of the wolves, she joins Jacob's pack to protect her younger brother Seth.",
        "image": "static/images/wolf-leah.jpg",
    },
    {
        "id": "paul",
        "name": "Paul Lahote",
        "faction": "pack",
        "group_label": "Quileute Wolf Pack • Enforcer",
        "actor": "Alex Meraz",
        "gift": "Dark Silver-Gray Wolf • Fighter",
        "quote": "Try me.",
        "summary": (
            "Hot-tempered and fearless in battle, Paul is one of the fiercest fighters in "
            "Sam Uley's pack."
        ),
        "details": "Quick to phase in anger, his fierce energy softens after he imprints on Jacob's older sister, Rachel Black.",
        "image": "static/images/wolf-paul.jpg",
    },
    {
        "id": "embry",
        "name": "Embry Call",
        "faction": "pack",
        "group_label": "Quileute Wolf Pack • Tracker",
        "actor": "Kiowa Gordon",
        "gift": "Gray Spotted Wolf • Tracker",
        "quote": "Looks like we're in this together.",
        "summary": (
            "One of Jacob's closest childhood friends from La Push, Embry phased shortly before "
            "Jacob and helped guide him into pack life."
        ),
        "details": "Calm, loyal, and observant, he patrols the rainy borders of the Olympic Peninsula without hesitation.",
        "image": "static/images/wolf-embry.jpg",
    },
    {
        "id": "quil",
        "name": "Quil Ateara V",
        "faction": "pack",
        "group_label": "Quileute Wolf Pack • Protector",
        "actor": "Tyson Houseman",
        "gift": "Chocolate-Brown Wolf • Protector",
        "quote": "I finally made the team!",
        "summary": (
            "Warm-hearted and full of humor, Quil looked forward to phasing so he could "
            "reunite with his best friends Jacob and Embry."
        ),
        "details": "Deeply kind and dependable, he brings levity to the pack even during the darkest battles.",
        "image": "static/images/wolf-quil.jpg",
    },
    {
        "id": "jared",
        "name": "Jared Cameron",
        "faction": "pack",
        "group_label": "Quileute Wolf Pack • Beta",
        "actor": "Bronson Pelletier",
        "gift": "Medium Brown Wolf • Patrol Leader",
        "quote": "Once you phase, everything changes.",
        "summary": (
            "The second Quileute to phase after Sam Uley, Jared serves as Sam's steady right-hand "
            "fighter and patrol leader."
        ),
        "details": "Imprinted on his classmate Kim Connweller, Jared balances sharp instincts with easygoing pack camaraderie.",
        "image": "static/images/wolf-jared.jpg",
    },
    # The Volturi (All Three Kings + Jane)
    {
        "id": "aro",
        "name": "Aro",
        "faction": "volturi",
        "group_label": "Volturi King • Spokesman",
        "actor": "Michael Sheen",
        "gift": "Tactile Telepathy",
        "quote": "Ah, young Bella. We've been waiting for you.",
        "summary": (
            "The theatrical, calculating chief leader of the Volturi in Volterra who enforces "
            "vampire law with ancient precision."
        ),
        "details": "Through touch, Aro accesses every thought and memory a person has ever held.",
        "image": "static/images/char-aro.jpg",
    },
    {
        "id": "marcus",
        "name": "Marcus",
        "faction": "volturi",
        "group_label": "Volturi King • Seer of Bonds",
        "actor": "Christopher Heyerdahl",
        "gift": "Relationship Identification",
        "quote": "Finally.",
        "summary": (
            "One of the three ancient kings of Volterra, Marcus is weary of immortality after "
            "losing his beloved mate Didyme centuries ago."
        ),
        "details": "He sees the strength and nature of emotional ties between people, immediately recognizing the rare bond between Edward and Bella.",
        "image": "static/images/char-marcus.jpg",
    },
    {
        "id": "caius",
        "name": "Caius",
        "faction": "volturi",
        "group_label": "Volturi King • Enforcer",
        "actor": "Jamie Campbell Bower",
        "gift": "Ruthless Authority & Law Enforcement",
        "quote": "We do not offer second chances.",
        "summary": (
            "The fiercest and most merciless of the three Volturi kings, Caius pushes hardest "
            "for swift punishment and absolute obedience."
        ),
        "details": "Holding an ancient hatred for shape-shifters and rule-breakers, he eagerly anticipates confrontation on the snowfield.",
        "image": "static/images/char-caius.jpg",
    },
    {
        "id": "jane",
        "name": "Jane",
        "faction": "volturi",
        "group_label": "Volturi Guard",
        "actor": "Dakota Fanning",
        "gift": "Mental Pain Illusion",
        "quote": "This may hurt just a little.",
        "summary": (
            "One of the Volturi's most feared enforcers, Jane maintains Volterra's iron rule "
            "with a single word and a cold gaze."
        ),
        "details": "Her psychic illusion of burning pain incapacitates nearly any opponent—until Bella's shield blocks it completely.",
        "image": "static/images/char-jane.jpg",
    },
    # Forks & Nomads
    {
        "id": "victoria",
        "name": "Victoria",
        "faction": "forks",
        "group_label": "Nomadic Vampire",
        "actor": "Rachelle Lefevre / Bryce Dallas Howard",
        "gift": "Enhanced Self-Preservation",
        "quote": "I'll never stop until she's gone.",
        "summary": (
            "Relentless, cunning, and fueled by vengeance for James, Victoria orchestrates "
            "the Seattle newborn army to destroy Bella."
        ),
        "details": "Her uncanny instinct for escaping danger lets her evade both the Cullens and the wolf pack for months.",
        "image": "static/images/char-victoria.jpg",
    },
]

PLACES = [
    {
        "id": "forks",
        "name": "Forks, Washington",
        "tag": "Misty Rain Forest Town",
        "region": "Olympic Peninsula, Pacific Northwest",
        "quote": "It was raining in Forks—just like every other day.",
        "summary": (
            "Shrouded in thick fog and towering evergreens, Forks has some of the heaviest "
            "rainfall in the contiguous United States."
        ),
        "details": "Constant overcast skies let the Cullens move through town without exposing their skin.",
        "image": "static/images/place-forks.jpg",
    },
    {
        "id": "forks-high",
        "name": "Forks High School",
        "tag": "Where The Saga Began",
        "region": "Forks, Washington",
        "quote": "You're impossibly fast. And strong.",
        "summary": (
            "A modest brick-and-evergreen high school where Bella Swan first locks eyes with "
            "Edward Cullen in biology class."
        ),
        "details": "Site of the icy parking-lot van rescue that first convinces Bella that Edward is far more than human.",
        "image": "static/images/place-forks-high.jpg",
    },
    {
        "id": "meadow",
        "name": "The Sunlit Meadow",
        "tag": "Secret Olympic Forest Clearing",
        "region": "Olympic Mountains, Washington",
        "quote": "This is the skin of a killer, Bella.",
        "summary": (
            "Hidden miles beyond the forest trails, this wildflower meadow is the one place "
            "where Edward steps willingly into direct sunlight."
        ),
        "details": "A sanctuary of quiet beauty that becomes both a romantic haven and later a turning point in New Moon.",
        "image": "static/images/place-meadow.jpg",
    },
    {
        "id": "lapush",
        "name": "La Push & First Beach",
        "tag": "Quileute Reservation Coastline",
        "region": "Western Coast of Washington",
        "quote": "Quileutes are a little bit magic.",
        "summary": (
            "Wild ocean surf, sea stacks, and bleached driftwood line the beaches of La Push, "
            "home to the Quileute tribe."
        ),
        "details": "Beyond the treaty line separating wolves from vampire territory, the coast echoes with ancient legends.",
        "image": "static/images/place-lapush.jpg",
    },
    {
        "id": "cullen-house",
        "name": "The Cullen House",
        "tag": "Hidden Forest Sanctuary",
        "region": "Deep Woods Near Forks",
        "quote": "Welcome to my home.",
        "summary": (
            "A modern glass-and-wood residence tucked high among the trees where warm light "
            "contrasts with the dark forest."
        ),
        "details": "Designed for privacy and gathering, it hosts family moments, woodland weddings, and strategy councils.",
        "image": "static/images/place-cullen-house.jpg",
    },
    {
        "id": "volterra",
        "name": "Volterra, Italy",
        "tag": "Ancient Hilltop & Volturi Halls",
        "region": "Tuscany, Italy",
        "quote": "Out into the sunlight.",
        "summary": (
            "Perched high above Tuscan valleys, Volterra blends historic stone streets with "
            "the shadowed power of the Volturi."
        ),
        "details": "Known for St. Marcus Day's crimson cloaks, clock-tower stakes, and subterranean stone chambers.",
        "image": "static/images/place-volterra.jpg",
    },
    {
        "id": "isle-esme",
        "name": "Isle Esme",
        "tag": "Private Tropical Sanctuary",
        "region": "Coast of Rio de Janeiro, Brazil",
        "quote": "Forever is only the beginning.",
        "summary": (
            "A secluded, moonlit island gifted by Carlisle to Esme, featuring white beaches, "
            "waterfall lagoons, and an open-air villa."
        ),
        "details": "Where Edward and Bella spend their honeymoon—and where Renesmee's story begins.",
        "image": "static/images/place-isle-esme.jpg",
    },
    {
        "id": "snowfield",
        "name": "The Frozen Snowfield",
        "tag": "Final Stand Clearing",
        "region": "Northern Woods Beyond Forks",
        "quote": "Alice's vision changed everything.",
        "summary": (
            "A vast, silent winter clearing framed by frosted evergreens where covens from "
            "every continent assemble beside the Quileute Pack."
        ),
        "details": "The dramatic stage of the final confrontation between the Cullens and the three Volturi kings.",
        "image": "static/images/place-snowfield.jpg",
    },
]

TIMELINE_EVENTS = [
    {
        "year": "2008 • PART I",
        "location": "Forks, Washington",
        "title": "Arrival in the Rain & The Forest Reveal",
        "chapter_slug": "twilight",
        "chapter_label": "Twilight",
        "color": "#5b9bd5",
        "summary": "Bella Swan moves to Forks, meets Edward Cullen in biology class, and uncovers the truth beneath the mist before James hunts her to Phoenix.",
        "image": "static/images/place-forks.jpg",
    },
    {
        "year": "2009 • PART II",
        "location": "La Push & First Beach",
        "title": "The Pack Awakens Across the Treaty Line",
        "chapter_slug": "new-moon",
        "chapter_label": "New Moon",
        "color": "#c9a654",
        "summary": "Left heartbroken after Edward's departure, Bella rebuilds with Jacob Black and discovers the ancient Quileute shape-shifter bloodline.",
        "image": "static/images/place-lapush.jpg",
    },
    {
        "year": "2009 • PART II",
        "location": "Volterra, Italy",
        "title": "Race to the Clock Tower at Noon",
        "chapter_slug": "new-moon",
        "chapter_label": "New Moon",
        "color": "#c9a654",
        "summary": "Bella and Alice race across Tuscany to stop Edward from stepping into the sunlight before the Volturi—bringing Aro's gaze onto Bella.",
        "image": "static/images/place-volterra.jpg",
    },
    {
        "year": "2010 • PART III",
        "location": "Olympic Forest & Meadow",
        "title": "The Newborn Army & An Uneasy Truce",
        "chapter_slug": "eclipse",
        "chapter_label": "Eclipse",
        "color": "#c84646",
        "summary": "Victoria raises an army of newborns in Seattle, forcing the Olympic Coven and Quileute Pack to fight side-by-side in the clearing.",
        "image": "static/images/place-meadow.jpg",
    },
    {
        "year": "2011 • PART IV",
        "location": "Cullen Sanctuary & Isle Esme",
        "title": "The Woodland Wedding & Bella's Transformation",
        "chapter_slug": "breaking-dawn-1",
        "chapter_label": "Breaking Dawn 1",
        "color": "#dfa145",
        "summary": "Edward and Bella wed beneath the evergreens, honeymoon on Isle Esme, and fight to save both Bella and Renesmee during a perilous birth.",
        "image": "static/images/place-isle-esme.jpg",
    },
    {
        "year": "2012 • PART V",
        "location": "The Frozen Snowfield",
        "title": "Witnesses of the World Against the Volturi",
        "chapter_slug": "breaking-dawn-2",
        "chapter_label": "Breaking Dawn 2",
        "color": "#a81c1c",
        "summary": "Bella masters her mental shield as covens from across the globe gather to stand against Aro, Marcus, and Caius in Alice's unforgettable vision.",
        "image": "static/images/place-snowfield.jpg",
    },
]

_MEM_RATINGS = {"sum": 0, "count": 0}


def _load_ratings():
    try:
        if os.path.exists(RATINGS_FILE):
            with open(RATINGS_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, dict) and "sum" in data and "count" in data:
                    return data
    except Exception:
        pass
    return dict(_MEM_RATINGS)


def _save_ratings(data):
    _MEM_RATINGS["sum"] = data["sum"]
    _MEM_RATINGS["count"] = data["count"]
    try:
        with open(RATINGS_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f)
    except Exception:
        pass


@app.context_processor
def inject_nav_parts():
    return {"nav_parts": list(SAGA_PARTS.values())}


@app.route("/")
def index():
    return render_template("index.html", hero_image=HERO_IMAGE, parts=list(SAGA_PARTS.values()))


@app.route("/saga")
def saga():
    return render_template("saga.html", hero_image=HERO_IMAGE, parts=list(SAGA_PARTS.values()))


@app.route("/timeline")
def timeline():
    return render_template("timeline.html", events=TIMELINE_EVENTS)


@app.route("/part/<part_slug>")
def part_detail(part_slug):
    normalized_slug = SLUG_ALIASES.get(part_slug.lower(), part_slug.lower())
    part_info = SAGA_PARTS.get(normalized_slug)
    if not part_info:
        return redirect(url_for("part_detail", part_slug="twilight"))

    idx = PART_ORDER.index(normalized_slug)
    prev_part = SAGA_PARTS[PART_ORDER[idx - 1]] if idx > 0 else None
    next_part = SAGA_PARTS[PART_ORDER[idx + 1]] if idx < len(PART_ORDER) - 1 else None

    return render_template(
        "part.html",
        part=part_info,
        part_slug=normalized_slug,
        parts=SAGA_PARTS,
        prev_part=prev_part,
        next_part=next_part,
    )


@app.route("/characters")
def characters():
    return render_template("characters.html", characters=CHARACTERS)


@app.route("/wolf-pack")
@app.route("/quileute-pack")
def wolf_pack():
    return render_template("wolf_pack.html", wolves=QUILEUTE_WOLVES)


@app.route("/places")
def places():
    return render_template("places.html", places=PLACES)


@app.route("/thunderball")
def thunderball():
    return render_template("thunderball.html")


@app.route("/blood-or-fur")
@app.route("/blood_or_fur")
def blood_or_fur():
    return render_template("blood_or_fur.html")


@app.route("/quiz")
def quiz():
    return render_template("quiz.html")


@app.route("/api/rate", methods=["GET", "POST"])
def api_rate():
    data = _load_ratings()
    if request.method == "POST":
        payload = request.get_json(silent=True) or {}
        try:
            stars = int(payload.get("stars", 0))
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid rating"}), 400
        if stars < 1 or stars > 5:
            return jsonify({"error": "Stars must be between 1 and 5"}), 400
        data["sum"] += stars
        data["count"] += 1
        _save_ratings(data)

    count = data["count"]
    avg = round(data["sum"] / count, 1) if count > 0 else 0.0
    return jsonify({"average": avg, "count": count})


@app.route("/sitemap.xml")
def sitemap():
    base_url = "https://twilight-saga.onrender.com"
    routes = [
        "", "/saga", "/timeline", "/characters", "/wolf-pack",
        "/places", "/thunderball", "/blood-or-fur", "/quiz",
    ] + [f"/part/{k}" for k in SAGA_PARTS]
    xml_lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for r in routes:
        xml_lines.append(f"  <url><loc>{base_url}{r}</loc><priority>0.9</priority></url>")
    xml_lines.append("</urlset>")
    return Response("\n".join(xml_lines), mimetype="application/xml")


@app.errorhandler(404)
def page_not_found(error):
    return render_template("404.html"), 404


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "1") == "1"
    port = int(os.environ.get("PORT", 5000))
    app.run(host="127.0.0.1", port=port, debug=debug_mode)
