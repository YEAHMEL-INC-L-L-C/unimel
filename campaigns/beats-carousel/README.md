# Beats carousel

Five swipeable cards that send people to beats.yeahmel.com.

| Folder | Size | Use it for |
|---|---|---|
| `images/4x5` | 1080 x 1350 | Instagram and Facebook feed |
| `images/1x1` | 1080 x 1080 | LinkedIn, and any feed that wants square |
| `images/9x16` | 1080 x 1920 | TikTok photo posts, Stories |

YouTube has no carousel ad like this. Use a vertical video (a Short) there.

## Words to paste

**Instagram, Facebook, TikTok**

> Verse is ready, beat isn't. Which one you hopping on: EREOIGO, LETSGO or BELIKETHAT? Every beat made start to finish by me. From $25 at beats.yeahmel.com

**LinkedIn**

> I produce every beat in my catalog start to finish. If you need music for a song, a video or a brand, you can preview it, pick a license and download it: beats.yeahmel.com

**Meta ad**

- Headline on beat cards: `Hear it first`
- Headline on the last card: `Beats from $25`
- Button: `Listen now` or `Shop now`

## Links that tell you where a click came from

Give each platform its own link. Swap `instagram` for `facebook`, `tiktok` or `linkedin`, and use `paid_social` for ads.

```
https://beats.yeahmel.com/?utm_source=instagram&utm_medium=organic_social&utm_campaign=beats_carousel
```

## Change the beats or the words

Edit `cards.json`, then run:

```bash
npm i playwright && npx playwright install chromium   # first time only
node render.js
```

It stops with an error if any text is too wide for a card. Check that prices and beat details match the store before you post.

Fonts are Archivo and DM Serif Display, both under the SIL Open Font License (see `fonts/`).
