# CampusFind website

React, Vite, GSAP and Three.js. Design rules are in [DESIGN.md](DESIGN.md).

```bash
npm install
npm run dev      # http://localhost:5173, uses the API on http://localhost:8081
npm run build    # set VITE_API_URL to use another API
```

| Where | What |
| --- | --- |
| `src/pages` | One file per page |
| `src/three/models.js` | The 3D things and the college, built from simple shapes |
| `src/three/hero.js`, `heroShader.js` | The opening scene and its print effect |
| `src/lib/pile.js` | The things that fall into the footer |
| `tools/pictures.mjs` | Draws the 3D models again as still pictures |
