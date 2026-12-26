#!/usr/bin/env python3
"""
projects-refresh.py  -  rewrites projects-data.json, the file behind the
Projects board on habit-modules.html.

It runs on Scott's machine, because that is the only place his project folders
exist. Everything it needs from the database is handed to it on stdin, because
the to-do list and the session records are not readable without a signed-in
session.

    cat db-facts.json | python3 projects-refresh.py            # write + publish
    cat db-facts.json | python3 projects-refresh.py --dry-run  # write only

db-facts.json looks like:
    { "project-you": { "pages":138, "open_jobs":82, "sessions":43,
                       "last_text":"Clever Phrases and Fun Facts",
                       "url":"mission.html" },
      "treadwell":   { "open_jobs":1, "sessions":1,
                       "last_text":"The decks reached v13 and Mike Cann's feedback came in" } }

Leave "pages" out and the first figure counts files in the folder instead.
Leave "last_text" out and the card asks for a first note instead.

Nothing here invents a fact. If a folder is missing, the card says the project
is brand new. If there is no picture, the card says there is no picture. The
board would rather show a gap than something that is not true.
"""

import base64, io, json, os, subprocess, sys
from datetime import datetime
from zoneinfo import ZoneInfo

# Scott's rules: every time and date on this project is Eastern, named as
# Eastern, and never the clock of whatever machine happens to be running.
ET = ZoneInfo("America/New_York")
def today_et():
    return datetime.now(ET).date()
def day_of(ts):
    return datetime.fromtimestamp(ts, ET).date()

ROOT = os.path.expanduser("~/mnt/CoWork")
OUT  = os.path.join(os.path.dirname(os.path.abspath(__file__)), "projects-data.json")

SUPA = "https://arnjntspmrhigodlssbn.supabase.co"
ANON = ("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybmpudHNwbXJoaWdvZGxzc2Ju"
        "Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYzMTQ0NTgsImV4cCI6MjEwMTg5MDQ1OH0."
        "UN4JMuoKaAWQfhiCstuoOJQ1sVU2hU5pK0tLBY60dfM")
PUTKEY = os.environ.get("PY_PUT_KEY") or open(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".put-key")).read().strip()  # never write the password in this file: it is public on the site

# ---- the only place to add a project -------------------------------------
# url is the page this card opens on the live site, a plain name ending in
# .html sitting beside habit-modules.html. Fixed here on purpose (Scott,
# Sep 20, 2026) so a rebuild can never lose it. A url handed in on stdin wins.
# The picture, in order: hero_pin (a file inside the project folder), then
# hero_url (a picture already on the site), then the newest picture in the
# folder, then nothing at all. Set neither and the card looks after itself.
PROJECTS = [
    dict(slug="project-you", name="Project YOU", accent="#3f6f8f",
         folder="Project YOU", url="mission.html",
         hero_pin=None, hero_url="https://xrodgers28.github.io/ProjectYou/project-you-logo.png",
         hero_fit="contain"),
    dict(slug="treadwell", name="TreadWell", accent="#2f5d50",
         folder="TreadWell", url="treadwell.html",
         hero_pin="08-Strategy-Bank/The TreadWell community - infographic.png",
         hero_url=None, hero_fit="cover"),
    dict(slug="elevator-pitch", name="Elevator Pitch", accent="#c2622a",
         folder="Elevator Pitch",
         hero_pin=None, hero_url=None, hero_fit="cover"),
]

SKIP_DIRS  = ("_to_delete", "_archived files", "_archive", ".git")
SKIP_FILES = (".DS_Store",)
PIC = (".png", ".jpg", ".jpeg", ".webp")


def walk(folder):
    """Every real file in a project folder, newest first. Returns (count, newest_date)."""
    n, newest, pics = 0, None, []
    for dirpath, dirnames, filenames in os.walk(folder):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for f in filenames:
            if f in SKIP_FILES or f.startswith("."):
                continue
            p = os.path.join(dirpath, f)
            try:
                m = os.path.getmtime(p)
            except OSError:
                continue
            n += 1
            d = day_of(m)
            if newest is None or d > newest:
                newest = d
            if f.lower().endswith(PIC):
                pics.append((m, p))
    pics.sort(reverse=True)
    return n, newest, [p for _, p in pics]


def hero(path_or_bytes, fit):
    """A 640x250 picture for the top of a card. Cropped from the TOP, because
    the top of a document is its title and the middle is body text."""
    from PIL import Image
    src = io.BytesIO(path_or_bytes) if isinstance(path_or_bytes, bytes) else path_or_bytes
    im = Image.open(src)
    W, H = 640, 250
    if fit == "contain":
        im = im.convert("RGBA")
        im.thumbnail((int(W * .60), int(H * .72)), Image.LANCZOS)
        c = Image.new("RGB", (W, H), (247, 249, 251))
        c.paste(im, ((W - im.width) // 2, (H - im.height) // 2), im)
        out = c
        q = 80
    else:
        im = im.convert("RGB")
        s = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        left = (im.width - W) // 2
        out = im.crop((left, 0, left + W, H))
        q = 72
    b = io.BytesIO()
    out.save(b, "JPEG", quality=q, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


def fetch(url):
    r = subprocess.run(["curl", "-sfL", "--max-time", "30", url], capture_output=True)
    return r.stdout if r.returncode == 0 else None


def state_for(newest, has_folder):
    """How the card describes itself. One rule, so two projects can be compared."""
    if not has_folder or newest is None:
        return "Brand new", "note", None
    days = (today_et() - newest).days
    if days <= 0:   return "Moving", "good", days
    if days < 7:    return "Warm",   "good", days
    if days < 30:   return "Quiet",  "warn", days
    return "Parked", "warn", days


def pretty(d):
    return d.strftime("%b %-d, %Y")


# ---- running without Scott's machine -------------------------------------
# The numbers come from the database, which anything can read. The folders only
# exist on his Mac. When this runs somewhere that cannot see them, it does NOT
# pretend the projects are empty: it carries the folder-side facts forward from
# the board already on the site and recomputes the "days since" from the stored
# date, so the card stays true rather than resetting to "brand new".
LIVE = "https://xrodgers28.github.io/ProjectYou/projects-data.json"

def previous_board():
    data = fetch(LIVE)
    if not data:
        return {}
    try:
        return {p["slug"]: p for p in json.loads(data).get("projects", [])}
    except Exception:
        return {}


def parse_day(s):
    try:
        return datetime.strptime(s, "%Y-%m-%d").date()
    except Exception:
        return None


def main():
    facts = {}
    if not sys.stdin.isatty():
        raw = sys.stdin.read().strip()
        if raw:
            facts = json.loads(raw)

    # always read the board already on the site: it is the safety net for a
    # picture that cannot be remade, as well as the source of the carried facts.
    folders_read = os.path.isdir(ROOT) and "--no-folders" not in sys.argv
    prev = previous_board()

    out = []
    for p in PROJECTS:
        f = facts.get(p["slug"], {})
        old = prev.get(p["slug"], {})
        folder = os.path.join(ROOT, p["folder"])
        has = folders_read and os.path.isdir(folder)
        n, newest, pics = walk(folder) if has else (0, None, [])
        carried = False
        if not has and old.get("last_touched"):
            # the date is a fact that was true when it was read; the number of
            # days since it is worked out fresh, so the card never goes stale.
            newest = parse_day(old["last_touched"])
            carried = newest is not None
        state, tone, days = state_for(newest, has or carried)

        if state == "Brand new":
            status = "Nothing in it yet. <b>Give it a folder</b> and this card starts filling itself in."
        elif days <= 0:
            status = "Something changed <b>today</b>."
        elif days == 1:
            status = "Last touched <b>yesterday</b>, " + pretty(newest) + "."
        elif days < 7:
            status = "Last touched <b>" + str(days) + " days ago</b>, " + pretty(newest) + "."
        else:
            status = "Nothing has moved for <b>" + str(days) + " days</b>. Last touched " + pretty(newest) + "."
        if f.get("status_extra"):
            status += " " + f["status_extra"]

        # the picture: a pinned one, else the newest picture in the folder,
        # else a picture named by URL, else nothing at all.
        img, src = None, None
        try:
            if p.get("hero_pin") and os.path.isfile(os.path.join(folder, p["hero_pin"])):
                src = p["hero_pin"]
                img = hero(os.path.join(folder, p["hero_pin"]), p["hero_fit"])
            elif p.get("hero_url"):
                data = fetch(p["hero_url"])
                if data:
                    src = p["hero_url"].rsplit("/", 1)[-1]
                    img = hero(data, p["hero_fit"])
            if img is None and pics:
                src = os.path.relpath(pics[0], folder)
                img = hero(pics[0], p["hero_fit"])
            if img is None and old.get("hero"):
                img, src = old["hero"], old.get("hero_from")
        except Exception as e:
            sys.stderr.write("picture skipped for %s: %s\n" % (p["slug"], e))
            img, src = None, None

        # Three figures, in the same three places on every card so they can be
        # read across. The first is whatever best measures the size of the
        # project: pages for the one that is a website, files for the rest.
        # The other two are the same for everybody, which is the whole point.
        figures = f.get("figures")
        if not figures:
            def fig(count, one, many):
                return {"n": str(count), "l": one if count == 1 else many}
            if f.get("pages") is not None:
                first = fig(f["pages"], "Page live", "Pages live")
            elif has:
                first = fig(n, "File", "Files")
            elif (old.get("figures") or [None])[0]:
                first = old["figures"][0]
            else:
                first = fig(0, "File", "Files")
            figures = [first,
                       fig(f.get("open_jobs", 0), "Open job", "Open jobs"),
                       fig(f.get("sessions", 0),  "Session",  "Sessions")]

        out.append(dict(slug=p["slug"], name=p["name"], accent=p["accent"],
                        state=state, tone=tone, status=status,
                        hero=img, hero_fit=p["hero_fit"], hero_from=src,
                        figures=figures[:3],
                        last_touched=(newest.isoformat() if newest else None),
                        last_label=f.get("last_label", "Last thing finished" if f.get("last_text") else "Waiting on you"),
                        last_text=f.get("last_text", "A first note from you about what this project is for"),
                        url=f.get("url") or p.get("url")))

    now = datetime.now(ET)
    label = now.strftime("%b %-d, %Y at %-I:%M%p ET").replace("AM", "am").replace("PM", "pm")
    if not folders_read:
        label += " (numbers only, the folders on your Mac were not read)"
    doc = {"version": "1.1",
           "checked": now.isoformat(timespec="seconds"),
           "checked_label": label,
           "projects": out}
    body = json.dumps(doc, separators=(",", ":"))
    open(OUT, "w").write(body)
    print("wrote %s, %d bytes" % (OUT, len(body)))

    if "--dry-run" in sys.argv:
        return

    gz = subprocess.run(["gzip", "-nc", OUT], capture_output=True).stdout
    payload = json.dumps({"path": "projects-data.json",
                          "gzb64": base64.b64encode(gz).decode()})
    r = subprocess.run(["curl", "-s", "-X", "POST", SUPA + "/functions/v1/stput",
                        "-H", "apikey: " + ANON, "-H", "Authorization: Bearer " + ANON,
                        "-H", "x-put-key: " + PUTKEY, "-H", "Content-Type: application/json",
                        "--data-binary", "@-"], input=payload.encode(), capture_output=True)
    print(r.stdout.decode().strip())


if __name__ == "__main__":
    main()
