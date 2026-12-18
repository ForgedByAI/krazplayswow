# KrazPlaysWoW — сайт

Статичен сайт (HTML/CSS/JS, без база данни) за KrazPlaysWoW — Horde Shaman, WoW: Forever.

## Структура

| Файл / папка | Какво е |
|---|---|
| `index.html` | Начало: hero, Twitch плейър + график, Армори, гайдове, Blue Tracker, YouTube, социални мрежи |
| `bluetracker.html` | Всички Forever blue постове, с филтри и търсене |
| `talents.html` | Талант калкулатор за всички 9 класа + последни класови промени |
| `guides/` | Гайдове (Leveling, PvP) |
| `assets/js/config.js` | **Тук сменяш всичко**: герой, реалм, график, линкове, YouTube ID |
| `assets/css/style.css` | Дизайн (цветове горе в `:root`) |
| `data/*.json` | Генерира се автоматично — не редактирай на ръка |
| `scripts/update-data.mjs` | Скрипт, който тегли blue постове, видеа и армори |
| `.github/workflows/update-data.yml` | Пуска скрипта на всеки час в GitHub (безплатно) |

## Локален преглед

```bash
python3 -m http.server 8765
```

После отвори http://localhost:8765 (Twitch плейърът работи само през сървър, не при двоен клик на файла).

## Безплатен хостинг (препоръка: GitHub Pages)

1. Направи акаунт в GitHub и ново **public** repository, напр. `krazplayswow-site`.
2. Качи всички файлове от тази папка (вкл. скритата `.github`).
3. Settings → Pages → Source: **Deploy from a branch** → `main` / `root` → Save.
4. Settings → Actions → General → Workflow permissions → **Read and write**.
5. Actions → *Update site data* → **Run workflow** (после се пуска сам всеки час).

Сайтът ще е на `https://<потребител>.github.io/krazplayswow-site/`.

**Свой домейн** (напр. `krazplayswow.tv`): Settings → Pages → Custom domain, и при регистратора добави DNS записите, които GitHub покаже. HTTPS е безплатен.

Алтернатива: Cloudflare Pages (също безплатно) — свързваш същото repository.

## Автоматично обновяване

- **Blue Tracker** — работи веднага, без настройки. Взима постове от официалните форуми (EU + US) и оставя само WoW: Forever.
- **YouTube видеа** — работи (Channel ID е в `config.js` → `youtubeChannelId`).
- **Армори** — работи без ключове: скриптът чете публичната ти армори страница (`config.js` → `main.armoryUrl`)
  и обновява ниво, таланти, екипировка, енчанти, професии, honor kills и PvP ранг.
  Ако смениш мейна, просто смени линка.
- **Live статус** — проверява се директно в браузъра на всеки 2 минути, без ключове.
