import os
from flask import Flask, render_template, redirect, url_for, Response, abort

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-change-in-production")
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 31536000

HERO_IMAGE = "static/images/forest-hero.jpg"

SAGA_PARTS = {
    "twilight": {
        "slug": "twilight",
        "nav_label": "Twilight",
        "part_label": "PART I • 2008",
        "title": "Twilight",
        "color": "#5b9bd5",
        "tagline": "When you can live forever, what do you live for?",
        "short_story": (
            "Bella Swan moves to rainy Forks, Washington, and is drawn to Edward Cullen, "
            "a pale, enigmatic classmate hiding a dangerous secret. When a nomadic tracker "
            "named James targets Bella, the Cullen family steps in to protect her."
        ),
        "image": "static/images/movie-twilight.jpg",
    },
    "new-moon": {
        "slug": "new-moon",
        "nav_label": "New Moon",
        "part_label": "PART II • 2009",
        "title": "The Twilight Saga: New Moon",
        "color": "#c9a654",
        "tagline": "The next chapter begins.",
        "short_story": (
            "After Edward leaves Forks believing Bella is safer apart from him, she falls into "
            "deep grief until Jacob Black draws her back toward life—revealing the Quileute "
            "wolf pack before Bella rushes to Volterra to save Edward."
        ),
        "image": "static/images/movie-new-moon.jpg",
    },
    "eclipse": {
        "slug": "eclipse",
        "nav_label": "Eclipse",
        "part_label": "PART III • 2010",
        "title": "The Twilight Saga: Eclipse",
        "color": "#c84646",
        "tagline": "It all begins... with a choice.",
        "short_story": (
            "As mysterious attacks strike Seattle, Victoria raises an army of newborn vampires "
            "to hunt Bella. The Cullens and the Quileute wolves form an uneasy truce to defend "
            "Forks while Bella faces her deepest choice."
        ),
        "image": "static/images/movie-eclipse.jpg",
    },
    "breaking-dawn-1": {
        "slug": "breaking-dawn-1",
        "nav_label": "Breaking Dawn 1",
        "part_label": "PART IV • 2011",
        "title": "The Twilight Saga: Breaking Dawn – Part 1",
        "color": "#dfa145",
        "tagline": "Forever is only the beginning.",
        "short_story": (
            "Bella and Edward marry and travel to Isle Esme, where an unexpected pregnancy "
            "begins. The rapid growth of their child Renesmee pushes Bella to the brink until "
            "Edward's venom transforms her."
        ),
        "image": "static/images/movie-breaking-dawn-1.jpg",
    },
    "breaking-dawn-2": {
        "slug": "breaking-dawn-2",
        "nav_label": "Breaking Dawn 2",
        "part_label": "PART V • 2012",
        "title": "The Twilight Saga: Breaking Dawn – Part 2",
        "color": "#a81c1c",
        "tagline": "The epic finale that will live forever.",
        "short_story": (
            "Awakening as a newborn vampire with a mental shield, Bella joins the Cullens in "
            "gathering vampire witnesses across the globe to stand against Aro and the Volturi "
            "in a high-stakes confrontation."
        ),
        "image": "static/images/movie-breaking-dawn-2.jpg",
    },
}

SLUG_ALIASES = {
    "new_moon": "new-moon",
    "breaking_dawn_1": "breaking-dawn-1",
    "breaking_dawn_2": "breaking-dawn-2",
    "breaking-dawn-part-1": "breaking-dawn-1",
    "breaking-dawn-part-2": "breaking-dawn-2",
}

CHARACTERS = [
    {
        "id": "edward",
        "name": "Edward Cullen",
        "group_label": "Olympic Coven",
        "actor": "Robert Pattinson (born May 13, 1986)",
        "gift": "Telepathy",
        "quote": "You are my life now.",
        "summary": (
            "Character lore: Born Edward Anthony Masen on June 20, 1901 in Chicago and turned "
            "at age 17 during the 1918 influenza pandemic, Edward follows Carlisle's "
            "compassionate 'vegetarian' path."
        ),
        "details": "He reads nearby thoughts—except Bella's—and acts as a devoted protector and pianist.",
        "image": "static/images/char-edward.jpg",
    },
    {
        "id": "bella",
        "name": "Bella Swan",
        "group_label": "Olympic Coven / Shield-Bearer",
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
    {
        "id": "jacob",
        "name": "Jacob Black",
        "group_label": "Quileute Wolf Pack",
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
        "id": "alice",
        "name": "Alice Cullen",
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
        "id": "aro",
        "name": "Aro",
        "group_label": "The Volturi",
        "actor": "Michael Sheen",
        "gift": "Tactile Telepathy",
        "quote": "Ah, young Bella. We've been waiting for you.",
        "summary": (
            "The theatrical, calculating leader of the Volturi in Volterra who enforces vampire "
            "law with ancient precision."
        ),
        "details": "Through touch, Aro accesses every thought and memory a person has ever held.",
        "image": "static/images/char-aro.jpg",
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
        "details": "Designed for privacy and gathering, it hosts family moments and strategy councils.",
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
        "details": "Known for dramatic clock-tower stakes and subterranean chambers.",
        "image": "static/images/place-volterra.jpg",
    },
]


@app.context_processor
def inject_nav_parts():
    return {"nav_parts": list(SAGA_PARTS.values())}


@app.route("/")
def index():
    return render_template("index.html", hero_image=HERO_IMAGE, parts=list(SAGA_PARTS.values()))


@app.route("/saga")
def saga():
    return render_template("saga.html", hero_image=HERO_IMAGE, parts=list(SAGA_PARTS.values()))


@app.route("/part/<part_slug>")
def part_detail(part_slug):
    normalized_slug = SLUG_ALIASES.get(part_slug.lower(), part_slug.lower())
    part_info = SAGA_PARTS.get(normalized_slug)
    if not part_info:
        return redirect(url_for("part_detail", part_slug="twilight"))
    return render_template(
        "part.html",
        part=part_info,
        part_slug=normalized_slug,
        parts=SAGA_PARTS,
    )


@app.route("/characters")
def characters():
    return render_template("characters.html", characters=CHARACTERS)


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


@app.route("/sitemap.xml")
def sitemap():
    base_url = "https://twilight-saga.onrender.com"
    routes = ["", "/saga", "/characters", "/places", "/thunderball", "/blood-or-fur", "/quiz"] + [
        f"/part/{k}" for k in SAGA_PARTS
    ]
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
    abort(404)


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "1") == "1"
    port = int(os.environ.get("PORT", 5000))
    app.run(host="127.0.0.1", port=port, debug=debug_mode)