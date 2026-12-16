# What the social previews of top-starred repositories have in common

Measured on December 16, 2026. This study is the basis for the `billboard`, `lockup` and `statement`
layouts.

**Short version:** most well-known repositories put a logo and a name on plain white or black, with
very few words. That makes a flat, full-color card with one large object and one short line easy to
tell apart from its neighbors. The study describes what cards look like. It does not show that any
design earns more clicks, because GitHub does not publish that data.

## What was measured

| Group | Repositories | With a custom card | Measured for color and shape | Read for text | Sorted by type |
| --- | --- | --- | --- | --- | --- |
| Top: 5,000+ stars, everything GitHub search returned | 13,173 | 2,921 (22.2%) | 2,909 | 599 most-starred | 224 most-starred |
| Small: 20 to 200 stars, created on 110 random days, 2015 to mid-2026 | 31,481 | 1,277 (4.1%) | 1,199 at random | 524 | 110 |

Text was read with RapidOCR, which can miss small logos and stylized lettering. One reader sorted the
cards by type from thumbnails, so borderline cards could go either way.

## Findings

Custom cards are more common on bigger projects. This shows who makes one, not that a card earns stars.

| Stars | Custom card |
| --- | --- |
| 20 to 200 | 4.1% |
| 5,000 to 7,500 | 18.4% |
| 7,500 to 10,000 | 21.1% |
| 10,000 to 20,000 | 22.2% |
| 20,000 to 50,000 | 29.0% |
| 50,000 to 100,000 | 35.1% |
| Over 100,000 | 41.6% |

| Measure | Top | Small |
| --- | --- | --- |
| White or near-white background | 43.7% | 41.0% |
| Black or near-black background | 26.5% | 24.7% |
| Picture or gradient background | 17.9% | 22.7% |
| One strong background color | 7.8% | 6.3% |
| Muted background color | 4.2% | 5.4% |
| Empty background, median share of the card | 80% | 75% |
| Aspect ratio close to 2:1 | 67% | 51% |
| Words, median | 5 | 3 |
| Repository name appears on the card | 69% | 38% |
| Largest text has 7:1 contrast or better | 78% | 77% |
| Largest text under 20 px when the card is 500 px wide | 13% | 23% |

| Type | Top | Small |
| --- | --- | --- |
| Logo and name | 59% | 52% |
| Headline | 13% | 1% |
| Screenshot | 12% | 20% |
| Character or scene | 8% | 15% |
| Dense text | 8% | 12% |

Color, busyness and contrast barely differ between the groups. The larger gaps are in what the card
says (the name, a headline), how large the text is, and whether the card fits GitHub's 2:1 shape.

## Rules, and where RepoCard applies them

Each rule joins a finding above with published research. That research tested photographs, charts, web
pages and word lists, not repository cards, so treat the rules as a reasoned starting point.

| Rule | Why | In RepoCard |
| --- | --- | --- |
| Fill the card with one color | Items that differ from their neighbors are remembered better [1], and the neighbors are mostly white and black | `flat` background, `brand` and the seven full-strength palettes |
| Show one object people can name | Recognizable objects make images and charts more memorable [2, 3] | Organization avatar, or an object drawn from the project's subject |
| Make the name huge | 13% of top cards have no text above 20 px at feed size | `billboard` and `lockup` |
| Say one thing, in about 48 characters | Headlines are 13% of top cards and 1% of small ones | `feedLine()` keeps one whole phrase; `statement` makes it the headline |
| Leave most of it empty | Simple, familiar pages are judged more attractive at a glance [4, 5] | Feed layouts drop stats, chips and topics |
| Keep text at 7:1 contrast | Text that is easy to process is liked more [6] | Text color is computed from the background |

## Limits

- Nothing here measures clicks. A click test on the same repositories with different cards would.
- Popular repositories also differ in age, money and staff, so a gap between the groups is not proof
  that the design caused anything.
- GitHub search returns public repositories only. A few cards failed to download or open.
- One card (`rokartur/rscode`) changed during the day and was measured in its newer version.

## Sources

1. Hunt, R. R. (1995). The subtlety of distinctiveness: What von Restorff really did. *Psychonomic Bulletin & Review*.
2. Isola, P., Xiao, J., Torralba, A., Oliva, A. (2011). What makes an image memorable? *CVPR*.
3. Borkin, M. A., et al. (2013). What makes a visualization memorable? *IEEE TVCG*.
4. Lindgaard, G., et al. (2006). Attention web designers: You have 50 milliseconds to make a good first impression! *Behaviour & Information Technology*.
5. Tuch, A. N., et al. (2012). The role of visual complexity and prototypicality regarding first impression of websites. *International Journal of Human-Computer Studies*.
6. Reber, R., Schwarz, N., Winkielman, P. (2004). Processing fluency and aesthetic pleasure. *Personality and Social Psychology Review*.
