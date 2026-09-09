import urllib.request
import re
from urllib.parse import urljoin

url = "https://ferreiradesentupidora.shop/"
req = urllib.request.Request(
    url,
    headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"}
)
html = urllib.request.urlopen(req, timeout=10).read().decode("utf-8", errors="ignore")

# Find img tags and src/srcset
imgs = re.findall(r'<img[^>]+src=["\']([^"\']+)["\']', html, re.IGNORECASE)
backgrounds = re.findall(r'url\(["\']?([^"\'\)]+)["\']?\)', html, re.IGNORECASE)
links = re.findall(r'href=["\']([^"\']+\.(?:png|jpg|jpeg|webp|ico|svg))["\']', html, re.IGNORECASE)

all_found = set(imgs + backgrounds + links)
for item in sorted(all_found):
    full_url = urljoin(url, item)
    print("FOUND:", full_url)
