"""Render small OSM API XML extracts into modern city-center maps."""
from html import escape
from math import cos, radians
from pathlib import Path
from xml.etree import ElementTree
import re
import sys

ROOT = Path(__file__).resolve().parent
MAIN_ROADS = {"motorway", "trunk", "primary", "secondary", "tertiary"}
SIDE_ROADS = {"residential", "service", "unclassified", "living_street", "pedestrian"}


def draw(path, name, lat, lon):
    source = ElementTree.parse(path).getroot()
    bounds = {key: float(value) for key, value in source.find("bounds").attrib.items()}
    longitude_scale = cos(radians(lat))
    horizontal = (bounds["maxlon"] - bounds["minlon"]) * longitude_scale
    vertical = bounds["maxlat"] - bounds["minlat"]
    degrees_per_pixel = min(horizontal / 640, vertical / 400)
    points = {}
    for node in source.findall("node"):
        x = 320 + (float(node.get("lon")) - lon) * longitude_scale / degrees_per_pixel
        y = 200 - (float(node.get("lat")) - lat) / degrees_per_pixel
        points[node.get("id")] = (x, y)

    layers = {"park": [], "water": [], "stream": [], "street": [], "road": []}
    for way in source.findall("way"):
        tags = {part.get("k"): part.get("v") for part in way.findall("tag")}
        nodes = [points.get(part.get("ref")) for part in way.findall("nd")]
        if len(nodes) < 2 or None in nodes:
            continue
        xs, ys = zip(*nodes)
        if min(xs) > 640 or max(xs) < 0 or min(ys) > 400 or max(ys) < 0:
            continue

        highway = tags.get("highway")
        closed = nodes[0] == nodes[-1]
        if highway in MAIN_ROADS:
            layer = "road"
        elif highway in SIDE_ROADS:
            layer = "street"
        elif closed and (tags.get("natural") == "water" or tags.get("waterway") == "riverbank"):
            layer = "water"
        elif tags.get("waterway") in {"river", "canal", "stream"}:
            layer = "stream"
        elif closed and (tags.get("leisure") in {"park", "garden"} or tags.get("natural") == "wood"):
            layer = "park"
        else:
            continue
        path_data = "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in nodes)
        if layer in {"park", "water"}:
            path_data += "Z"
        layers[layer].append(f'<path d="{path_data}"/>')

    if len(layers["road"]) + len(layers["street"]) < 20:
        raise ValueError(f"Insufficient road data for {name}")
    styles = {
        "park": 'fill="#d0e6d2"', "water": 'fill="#a5d2eb"',
        "stream": 'fill="none" stroke="#a5d2eb" stroke-width="8"',
        "street": 'fill="none" stroke="#fff" stroke-width="2.7"',
        "road": 'fill="none" stroke="#af956f" stroke-width="3.1"',
    }
    shapes = "\n".join(f'<g {styles[key]} stroke-linecap="round" stroke-linejoin="round">{"".join(paths)}</g>'
                       for key, paths in layers.items())
    meters_per_pixel = 111_320 * degrees_per_pixel
    scale = max(n for n in (10, 25, 50, 100, 200, 500, 1000) if n < 140 * meters_per_pixel)
    bar_end = 28 + scale / meters_per_pixel
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img">
<title>{escape(name)}现代街区图</title><desc>根据 OpenStreetMap 渲染的中心街区。道路和水系经过简化。</desc>
<rect width="640" height="400" fill="#ede6d6"/>
{shapes}
<g fill="#233b4d" font-family="system-ui,sans-serif">
<rect x="18" y="18" width="146" height="33" rx="6" fill="#f9f8f0" opacity=".92"/>
<text x="28" y="40" font-size="19" font-weight="700">{escape(name)}</text>
<path d="M28 370v-6h{bar_end-28:.1f}v6" fill="none" stroke="#233b4d" stroke-width="2"/>
<text x="28" y="386" font-size="12">{scale} m</text>
<text x="598" y="38" font-size="19" font-weight="700">↑ N</text>
</g></svg>
'''


def main(source):
    atlas = (ROOT / "dist/atlas.js").read_text(encoding="utf-8")
    cities = re.findall(r"id:'([^']+)',name:'([^']+)',latin:'[^']+',icon:'[^']+',lat:([0-9.]+),lon:([0-9.]+)", atlas)
    if len(cities) != 7:
        raise ValueError("Expected the seven cities in atlas.js")
    out = ROOT / "dist/assets/cities"
    out.mkdir(exist_ok=True)
    for code, name, lat, lon in cities:
        result = draw(source / (code + ".osm"), name, float(lat), float(lon))
        (out / (code + ".svg")).write_text(result, encoding="utf-8")
        print(code, len(result))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
