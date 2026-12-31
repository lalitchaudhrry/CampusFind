# Design

The idea: a printed collage of a campus where everything is lost, in black dots on coloured paper. A magnifying glass shows the same place in full colour, with everything found. Scrolling makes the glass grow until the whole screen is the found world.

## Colour

| Name | Value | Used for |
| --- | --- | --- |
| Teal | `#19aba5` | The sky and the inner pages |
| Marigold | `#ffc21a` | The hill, the latest finds, chosen buttons |
| Sun | `#ff6a1f` | The sun and every main button |
| Cobalt | `#1f55e0` | The letters in the found world, keyboard focus |
| Grass | `#0b7f70` | The hill in the found world and the section under it |
| Ink | `#10233b` | Text, printed dots, the footer |

No red or purple backgrounds.

## Type

The same fonts as the portfolio: **Archivo** for the opening and the footer, **Shrikhand** for headings, **Anek Latin** for everything you read.

## Motion

| Where | What happens |
| --- | --- |
| Opening | Lost things drop in and float. The glass follows the pointer and nudges them |
| First scroll | The glass grows over the screen and "Lost it?" becomes "Found it!" |
| How it works | Two halves of a torn page meet, the match score counts up, and the question is asked |
| Latest finds | The cards slide sideways as you scroll |
| Footer | Things fall into a pile that you can throw around |
| Between pages | The picture on a card grows into the picture on its page |

- With "reduce motion" on, the opening is a still picture and nothing is pinned.
- On slow devices the opening draws fewer pixels to stay smooth.
- Scrolling is never locked.
