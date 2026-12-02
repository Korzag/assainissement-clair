"""Reconstruit les pages statiques depuis les chroniques en JSON."""
from pathlib import Path
from html import escape
import json
from datetime import date
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
DOMAIN = "https://assainissement-clair.fr"
TITLE = "La Marge civique"


def page(path, title, description, body):
    target = PUBLIC / (path.strip("/") + "/index.html" if path != "/" else "index.html")
    if path == "/404.html":
        target = PUBLIC / "404.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(f'''<!doctype html>
<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} · {TITLE}</title><meta name="description" content="{escape(description, quote=True)}">
<link rel="stylesheet" href="/journal.css"><body><a class="skip" href="#contenu">Aller au contenu</a>
<header><a class="brand" href="/">{TITLE}</a><nav aria-label="Navigation principale"><a href="/#chroniques">Chroniques</a><a href="/a-propos/">À propos</a></nav></header>
<main id="contenu">{body}</main><footer><a class="brand" href="/">{TITLE}</a><span>Carnet d’opinions politiques</span></footer></body></html>''', encoding="utf-8")


articles = sorted(((p.stem, json.loads(p.read_text(encoding="utf-8"))) for p in (ROOT / "chroniques").glob("*.json")), key=lambda pair: (date.fromisoformat(pair[1]["date"]), pair[0]), reverse=True)
cards = []
urls = ["/", "/a-propos/"]
for slug, article in articles:
    url = f"/chroniques/{slug}/"
    urls.append(url)
    title, summary, category = (escape(article[key]) for key in ("titre", "chapeau", "rubrique"))
    day = date.fromisoformat(article["date"]).strftime("%d.%m.%Y")
    meta = f'<p class="meta">{category} <span> / </span> {day}</p>'
    paragraphs = "".join(f"<p>{escape(paragraph)}</p>" for paragraph in article["texte"])
    page(url, article["titre"], article["chapeau"], f'<article class="reading">{meta}<h1>{title}</h1><p class="lead">{summary}</p><div class="prose">{paragraphs}</div><a href="/#chroniques">Toutes les chroniques</a></article>')
    cards.append(f'<article>{meta}<h2><a href="{url}">{title}</a></h2><p>{summary}</p></article>')

if articles:
    slug, first = articles[0]
    feature = f'''<section class="feature"><div><p class="meta">À la une · {escape(first["rubrique"])}</p><h1><a href="/chroniques/{slug}/">{escape(first["titre"])}</a></h1><p class="lead">{escape(first["chapeau"])}</p><a class="button" href="/chroniques/{slug}/">Lire la chronique</a></div><aside aria-label="Extrait de la chronique"><b aria-hidden="true">“</b><blockquote>{escape(first["extrait"])}</blockquote></aside></section>'''
else:
    feature = "<h1>Le carnet politique</h1>"
page("/", "Le carnet politique", "Opinions et chroniques sur l’industrie, les territoires et la vie démocratique.", feature + '<section id="chroniques"><h2 class="section-title">Les chroniques</h2><div class="grid">' + "".join(cards) + "</div></section>")
page("/a-propos/", "À propos", "La ligne éditoriale du carnet.", '<article class="reading"><p class="meta">Le carnet</p><h1>À propos</h1><div class="prose"><p>Que demande-t-on à une usine qui reçoit de l’argent public ? Qui peut encore prendre la parole dans une réunion de quartier à dix-huit heures ? La Marge civique part de questions concrètes pour discuter des décisions collectives.</p><p>Chaque chronique défend un point de vue et fait une place à l’objection qu’on pourrait lui opposer.</p></div><a href="/#chroniques">Parcourir les chroniques</a></article>')
page("/404.html", "Page introuvable", "Cette page est indisponible.", '<article class="reading"><p class="meta">Erreur 404</p><h1>Page introuvable</h1><p>Cette adresse ne correspond à aucune page du carnet.</p><a href="/">Revenir à la une</a></article>')
sitemap = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
for url in urls:
    ET.SubElement(ET.SubElement(sitemap, "url"), "loc").text = DOMAIN + url
ET.ElementTree(sitemap).write(PUBLIC / "sitemap.xml", encoding="utf-8", xml_declaration=True)
