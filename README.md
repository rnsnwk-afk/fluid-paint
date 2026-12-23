<a id="top"></a>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/fluid-paint/"><picture><source media="(max-width: 576px) and (prefers-color-scheme: light)" srcset="docs/look/compact-light.svg"><source media="(max-width: 576px)" srcset="docs/look/compact.svg"><source media="(prefers-color-scheme: light)" srcset="docs/look/cover-light.svg"><img src="docs/look/cover.svg" alt="Течение. Рисование жидкими красками" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/fluid-paint/"><img src="docs/look/open.svg" alt="Открыть" height="42"></a> &nbsp;
  <a href="#start"><img src="docs/look/start.svg" alt="Запуск" height="42"></a> &nbsp;
  <a href="#more"><img src="docs/look/all.svg" alt="Другие студии" height="42"></a>
</p>

<p align="center">
  <strong>Краски текут и смешиваются за пальцем, как настоящие.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&amp;logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/HTML-E34F26?logo=html5&amp;logoColor=white" alt="HTML">
  <img src="https://img.shields.io/badge/CSS-663399?logo=css&amp;logoColor=white" alt="CSS">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-lightgrey" alt="MIT"></a>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: light)" srcset="docs/look/flow-light.svg"><img src="docs/look/flow.svg" alt="Выбери цвет · Закрути поток · Сохрани рисунок" width="100%"></picture>
</p>

<a id="demo"></a>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/fluid-paint/"><picture>
  <source media="(max-width: 640px)" srcset="docs/demo-phone.webp">
  <img width="100%" src="docs/demo.webp" alt="Течение: цвета закручиваются вслед за пальцем">
</picture></a>
</p>

## <a><img src="docs/look/star.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Что умеет

- **Три режима.** «Свет» горит на тёмном, «Краска» мешается на бумаге, «Мрамор» повторяет технику эбру.
- **Честное смешивание.** В «Краске» жёлтый с синим дают зелёный: считается поглощение света, а не среднее между цветами.
- **Инструменты для мрамора:** капля, палочка, гребень, волна и завиток. Края пятен остаются чёткими.
- **Настройки жидкости:** вихри, густота, блеск. Может рисовать и сама, без вас.
- **Сохранение.** Картинка 4K и видео на 8 секунд.

Работает прямо в браузере, регистрация не нужна.

## <a><img src="docs/look/plug.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Как устроено

Обычные HTML, CSS и JavaScript, без сборки и библиотек.

| Файл | Что внутри |
|---|---|
| `fluid.js` | расчёт жидкости на видеокарте: скорость, давление, вихри |
| `pigment.js` | цвет: как краска поглощает свет |
| `marble.js` | капля, гребень и россыпь для мрамора |
| `app.js` | палец, режимы, настройки |
| `studio.js` | панель настроек: ползунки, палитры, карточки, запись видео |
| `kit.js` | мелочи: значки, уведомления, сохранение файлов |
| `palettes.js` | палитры |
| `rng.js` | случайные числа и шум по зерну |

<a id="start"></a>

## <a><img src="docs/look/terminal.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Запуск и тесты

<p align="center">
  <picture><source media="(prefers-color-scheme: light)" srcset="docs/look/terminal-light.svg"><img src="docs/look/terminal.svg" alt="Как склонировать репозиторий" width="100%"></picture>
</p>

```bash
python3 -m http.server 8000   # открыть http://localhost:8000
node --test                   # нужен Node.js 20 или новее
```

Лицензия MIT.

<p align="center">
  <img src="docs/look/line.svg" alt="" width="100%">
</p>

<details>

<summary><strong>Статистика проекта</strong></summary>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/fluid-paint/commits/main"><img src="https://img.shields.io/github/last-commit/rnsnwk-afk/fluid-paint?style=flat&amp;color=24af9b" alt="Последний коммит"></a>
  <a href="https://github.com/rnsnwk-afk/fluid-paint/stargazers"><img src="https://img.shields.io/github/stars/rnsnwk-afk/fluid-paint?style=flat&amp;color=24af9b" alt="Звёзды"></a>
  <a href="https://github.com/rnsnwk-afk/fluid-paint/forks"><img src="https://img.shields.io/github/forks/rnsnwk-afk/fluid-paint?style=flat&amp;color=24af9b" alt="Форки"></a>
  <a href="https://github.com/rnsnwk-afk/fluid-paint/issues"><img src="https://img.shields.io/github/issues/rnsnwk-afk/fluid-paint?style=flat&amp;color=24af9b" alt="Открытые задачи"></a>
  <a href="https://github.com/rnsnwk-afk/fluid-paint/"><img src="https://img.shields.io/github/repo-size/rnsnwk-afk/fluid-paint?style=flat&amp;color=24af9b" alt="Размер репозитория"></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/fluid-paint/graphs/contributors"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/chart-light.svg"><img src="docs/showcase/chart.svg" alt="Языки и коммиты проекта" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/fluid-paint/commits/main/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/events-light.svg"><img src="docs/showcase/events.svg" alt="Коммиты за 30 дней" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/fluid-paint/commits/main/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/grid-light.svg"><img src="docs/showcase/grid.svg" alt="Календарь коммитов" width="100%"></picture></a>
</p>

<p align="center">
  <sub>Графики на 23.12.2026 · <a href="docs/showcase/">Галерея оформления</a></sub>
</p>

</details>

<a id="more"></a>

<h3 align="center">Другие студии</h3>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/pixel-studio"><img src="docs/look/tile-pixel-studio.svg" alt="Пикс" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/drum-machine"><img src="docs/look/tile-drum-machine.svg" alt="Бочка" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/music-visualizer"><img src="docs/look/tile-music-visualizer.svg" alt="Пульс" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/planet-maker"><img src="docs/look/tile-planet-maker.svg" alt="Орбита" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/living-garden"><img src="docs/look/tile-living-garden.svg" alt="Сад" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/kaleidoscope-studio"><img src="docs/look/tile-kaleidoscope-studio.svg" alt="Узор" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/wallpaper-studio"><img src="docs/look/tile-wallpaper-studio.svg" alt="Фон" width="114"></a>
</p>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/rnsnwk-afk/?category=creative#catalog">Творчество</a> &nbsp;·&nbsp; <a href="https://github.com/rnsnwk-afk/fluid-paint/discussions">Обсуждения</a> &nbsp;·&nbsp; <a href="https://github.com/rnsnwk-afk/fluid-paint/releases/tag/showcase-2026.12">Скачать оформление</a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk">Все проекты</a> · <a href="https://github.com/rnsnwk-afk/fluid-paint/issues">Сообщить об ошибке</a> · <a href="LICENSE">MIT</a>
</p>

<p align="center">
  <a href="#top"><picture><source media="(prefers-color-scheme: light)" srcset="docs/look/footer-light.svg"><img src="docs/look/footer.svg" alt="Наверх" width="100%"></picture></a>
</p>
