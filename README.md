# SR Development: 3D tower website, four versions

Static pages, no build step. `index.html` links to all four.

| Folder | Idea |
| --- | --- |
| `v1/` | Tower with floor picker, fly-in through the balcony, room tour, day/night slider |
| `v2/` | Waterfront tower with mirrored water, apartment as a dollhouse cutaway, fly into a room |
| `v3/` | Six-building complex, clock, coloured 3D floor plans with prices, apartment search |
| `v4/` | Scroll-driven film: city, tower, blueprint floor, interior, white editorial ending |

- `shared/scene.js`: 3D scene used by v2 to v4 (city, bay, tower, furnished apartment). v1 is self-contained.
- `shared/common.js`, `shared/base.css`: languages (AZ/EN/RU), contact block, common styles.
- `vendor/`: three.js 0.147.0.

Run locally: `python3 -m http.server`, then open http://localhost:8000.

Project names, floors, areas, prices and availability are sample data. The contact form does not send anything yet.
