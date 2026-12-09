import json, urllib.request
for t in json.load(urllib.request.urlopen("http://127.0.0.1:8080/json", timeout=3)):
    print(t.get("type"), "|", t.get("title"), "|", t.get("url", "")[:90])
