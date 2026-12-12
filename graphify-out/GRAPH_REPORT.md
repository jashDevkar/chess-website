# Graph Report - chess  (2026-11-06)

## Corpus Check
- Corpus is ~10,456 words - fits in a single context window. You may not need a graph.

## Summary
- 211 nodes · 340 edges · 12 communities (10 shown, 2 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.92)
- Token cost: 154,163 input · 0 output

## Community Hubs (Navigation)
- Frontend Tooling & Deps
- Board UI & Piece Sprites
- Server Chess Engine
- Frontend Move Controller
- Fastify Server Package
- Piece Art Licensing
- Vite Starter Template
- TypeScript Config
- App Shell & Build
- Background Image
- Vite Deps Cache
- Unused Hero Image

## God Nodes (most connected - your core abstractions)
1. `Chess Piece Sprite Set` - 16 edges
2. `Creative Commons Attribution-ShareAlike Licence (Nevezd meg! - Így add tovább!)` - 13 edges
3. `Uray M. János (sprite author, 2013-2018)` - 13 edges
4. `Wikipedia Chess_*t45 Origin` - 13 edges
5. `compilerOptions` - 10 edges
6. `getMoves()` - 9 edges
7. `App()` - 8 edges
8. `getMoves()` - 8 edges
9. `checkStatus()` - 7 edges
10. `moveController()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `icons.svg SVG sprite sheet` --conceptually_related_to--> `React + Vite Template`  [AMBIGUOUS]
  frontend/public/icons.svg → frontend/README.md
- `Vite logo (lightning bolt with parentheses, dark-mode aware)` --conceptually_related_to--> `Vite`  [INFERRED]
  frontend/src/assets/vite.svg → frontend/README.md
- `React logo (atom, #00D8FF)` --conceptually_related_to--> `React`  [INFERRED]
  frontend/src/assets/react.svg → frontend/README.md
- `index.html (app shell, title 'chess')` --references--> `Favicon (purple Vite-style lightning bolt logo)`  [EXTRACTED]
  frontend/index.html → frontend/public/favicon.svg
- `Favicon (purple Vite-style lightning bolt logo)` --semantically_similar_to--> `Vite logo (lightning bolt with parentheses, dark-mode aware)`  [INFERRED] [semantically similar]
  frontend/public/favicon.svg → frontend/src/assets/vite.svg

## Import Cycles
- 2-file cycle: `frontend/src/utilities/controller.ts -> frontend/src/utilities/pieces_moves.ts -> frontend/src/utilities/controller.ts`

## Hyperedges (group relationships)
- **Vite React template scaffold assets (likely unused boilerplate in chess app)** — frontend_src_assets_react, frontend_src_assets_vite, frontend_public_favicon, frontend_public_icons, frontend_readme_react_vite_template [INFERRED 0.75]
- **Social/community link icons** — frontend_public_icons_bluesky_icon, frontend_public_icons_discord_icon, frontend_public_icons_github_icon, frontend_public_icons_x_icon, frontend_public_icons_social_icon [INFERRED 0.85]
- **All 12 Chess Piece Sprites** — frontend_pieces_bb_black_bishop, frontend_pieces_bk_black_king, frontend_pieces_bn_black_knight, frontend_pieces_bp_black_pawn, frontend_pieces_bq_black_queen, frontend_pieces_br_black_rook, frontend_pieces_wb_white_bishop, frontend_pieces_wk_white_king, frontend_pieces_wn_white_knight, frontend_pieces_wp_white_pawn, frontend_pieces_wq_white_queen, frontend_pieces_wr_white_rook, frontend_pieces_chess_piece_set [EXTRACTED 1.00]
- **White Piece Sprites** — frontend_pieces_wb_white_bishop, frontend_pieces_wk_white_king, frontend_pieces_wn_white_knight, frontend_pieces_wp_white_pawn, frontend_pieces_wq_white_queen, frontend_pieces_wr_white_rook [EXTRACTED 1.00]
- **Black Piece Sprites** — frontend_pieces_bb_black_bishop, frontend_pieces_bk_black_king, frontend_pieces_bn_black_knight, frontend_pieces_bp_black_pawn, frontend_pieces_bq_black_queen, frontend_pieces_br_black_rook [EXTRACTED 1.00]

## Communities (12 total, 2 thin omitted)

### Community 0 - "Frontend Tooling & Deps"
Cohesion: 0.07
Nodes (39): dependencies, react@^19.2.4, react-dom@^19.2.4, tailwindcss@^4.2.2, @tailwindcss/vite@^4.2.2, devDependencies, eslint@^9.39.4, @eslint/js@^9.39.4 (+31 more)

### Community 1 - "Board UI & Piece Sprites"
Cohesion: 0.08
Nodes (14): App(), black, pieceImages, SelectedCellType, white, Status, CheckMate, Safe (+6 more)

### Community 2 - "Server Chess Engine"
Cohesion: 0.12
Nodes (24): checkStatus(), getKingPosition(), getKingPositionProp, getMoves(), getOwnPieces(), getValidMovesProps, moveController(), PiecesReturnProp (+16 more)

### Community 3 - "Frontend Move Controller"
Cohesion: 0.15
Nodes (21): checkKingIsSafe(), checkStatus(), getKingPosition(), getKingPositionProp, getMoves(), getOwnPieces(), getValidMovesProps, isKingSafe() (+13 more)

### Community 4 - "Fastify Server Package"
Cohesion: 0.12
Nodes (17): fastify, nodemon, author, dependencies, fastify@^5.12.7, nodemon@^3.1.14, description, keywords (+9 more)

### Community 5 - "Piece Art Licensing"
Cohesion: 0.47
Nodes (16): Black Bishop Sprite, Black King Sprite, Black Knight Sprite, Black Pawn Sprite, Black Queen Sprite, Black Rook Sprite, Creative Commons Attribution-ShareAlike Licence (Nevezd meg! - Így add tovább!), Chess Piece Sprite Set (+8 more)

### Community 6 - "Vite Starter Template"
Cohesion: 0.12
Nodes (16): icons.svg SVG sprite sheet, Bluesky icon symbol, Discord icon symbol, Documentation icon symbol, GitHub icon symbol, Social (user + star) icon symbol, X (Twitter) icon symbol, Frontend README (React + Vite template) (+8 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.17
Nodes (11): compilerOptions, jsx, lib, module, moduleResolution, noEmit, skipLibCheck, strict (+3 more)

### Community 8 - "App Shell & Build"
Cohesion: 0.24
Nodes (9): index.html (app shell, title 'chess'), #root mount element, Favicon (purple Vite-style lightning bolt logo), Oxc, @vitejs/plugin-react (Oxc), @vitejs/plugin-react-swc (SWC), SWC, Vite (+1 more)

### Community 9 - "Background Image"
Cohesion: 0.67
Nodes (4): image.png (Gold King Background Image), Dark Checkered Chessboard Backdrop, Gold King Piece (focal subject), Blurred Silver Opposing Pieces

## Ambiguous Edges - Review These
- `React + Vite Template` → `icons.svg SVG sprite sheet`  [AMBIGUOUS]
  frontend/public/icons.svg · relation: conceptually_related_to

## Knowledge Gaps
- **22 isolated node(s):** `Safe`, `CheckMate`, `StaleMate`, `Safe`, `CheckMate` (+17 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 96 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Frontend Tooling & Deps` to `App Shell & Build`, `Board UI & Piece Sprites`?**
  _High betweenness centrality (0.173) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `Chess Piece Sprite Set` (e.g. with `Black Bishop Sprite` and `Black King Sprite`) actually correct?**
  _`Chess Piece Sprite Set` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Safe`, `CheckMate`, `StaleMate` to the rest of the system?**
  _22 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Frontend Tooling & Deps` be split into smaller, more focused modules?**
  _Cohesion score 0.06659619450317125 - nodes in this community are weakly interconnected._
- **Why does `Vite` connect `App Shell & Build` to `Vite Starter Template`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **Should `Board UI & Piece Sprites` be split into smaller, more focused modules?**
  _Cohesion score 0.08045977011494253 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `React + Vite Template` and `icons.svg SVG sprite sheet`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._