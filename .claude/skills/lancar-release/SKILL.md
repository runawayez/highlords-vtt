---
name: lancar-release
description: Publica uma release do Highlords VTT (versão, notas, tag e GitHub Release). Use quando o mantenedor pedir para lançar uma versão.
---

# Lançar release

1. Garanta `main` limpa e atualizada; rode `npm run check && npm test && npm run test:e2e`.
2. Atualize a versão em `package.json`, `package-lock.json`, `APP_VERSION` e os `version-tag` em `p2p/index.html`, e os testes que citam a versão.
3. Escreva `docs/releases/X.Y.md`, atualize `CHANGELOG.md`, o README (roadmap) e `docs/ANALISE_LANCAMENTO.md`.
4. PR para `main`, CI verde, merge.
5. `git tag -a vX.Y.Z -m "Highlords VTT X.Y.Z"` e `git push origin vX.Y.Z`; `gh release create vX.Y.Z --title ... --notes-file docs/releases/X.Y.md`.
6. Confirme o deploy da Vercel. **Não declare sucesso de multiplayer em redes reais sem teste real.**
