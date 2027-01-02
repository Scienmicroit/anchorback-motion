# Anchorback Motion

[简体中文](README.md) · **English**

**Back to where it came from.** · 「从哪来，回哪去」

Anchorback Motion is an open-source motion specification for the web. A dialog opens from the button that triggered it. Even if the button moves, the dialog returns to its latest position and gives it keyboard focus.

[Interactive site](https://scienmicroit.github.io/anchorback-motion/?lang=en) · [Timing curves](https://scienmicroit.github.io/anchorback-motion/?lang=en#timing) · [Changing digits](https://scienmicroit.github.io/anchorback-motion/?lang=en#numbers) · [Specification](docs/ui-interaction/README.md) · [Checklist](docs/ui-interaction/porting.md)

[![Anchorback Motion homepage. Open the interactive introduction.](docs/media/overview-en.png)](https://scienmicroit.github.io/anchorback-motion/?lang=en)

## Try the rule while you read it

On the [project site](https://scienmicroit.github.io/anchorback-motion/?lang=en), choose **Read the spec**. Select **Pin the trigger to the header**, then press `Esc`. Watch the reader return to the header. Keyboard focus follows it there. Open it again to move the button back.

[![Slow recording of the reader opening from the page and returning to the header](docs/media/reader.gif)](https://scienmicroit.github.io/anchorback-motion/?lang=en)

Open **Dismissal rules**, then **Keyboard and focus**. Press `Esc` to go back one level. Choose **Back to the specification** to close both inner panels together, or **Finish reading** to return the entire stack to the original trigger.

## Explore the site

- Use **Contents** to navigate to [Timing and easing](https://scienmicroit.github.io/anchorback-motion/?lang=en#timing). Arrow keys select a section. Press `Esc` or click outside to close the menu.
- Switch between **Open** and **Return**. Drag the playhead to inspect a point in time. Select 0.25× and replay the curve to see the overshoot settle. Speed applies only to the curve.
- Turn on **Reduce motion** and open the reader again. Focus still returns and the background unlocks when the reader closes.
- Under [Get started](https://scienmicroit.github.io/anchorback-motion/?lang=en#start), open **Review setup**. Check off items while reading. Scroll the trigger out of view before closing the panel to see how the return adapts.

### Changing digits

[![Recorded on the site, showing how digits move, carry, appear and disappear in both directions](docs/media/digits.gif)](https://scienmicroit.github.io/anchorback-motion/?lang=en#numbers)

Select any number under [Changing digits](https://scienmicroit.github.io/anchorback-motion/?lang=en#numbers), then select it again to reverse the transition. Compare `100 ⇄ 10`, which keeps the leading digits, with `99 ⇄ 100`, where the incoming and outgoing digits stagger independently. The final handoff preserves spacing and baseline.

## Use it in an existing project

The specification covers dialogs, menus, drawers and collapsible panels that an application renders on the same page. It also covers numeric changes, switches and sliders. Keep your components and styling. The specification, JSON tokens and plain HTML site require no runtime dependencies. Leave browser and system controls to the platform.

```sh
git clone https://github.com/Scienmicroit/anchorback-motion.git
cd anchorback-motion
```

You can also [download the source](https://github.com/Scienmicroit/anchorback-motion/archive/refs/heads/main.zip) and unzip it. Copy [`docs/ui-interaction/`](docs/ui-interaction/) into your project. Start with one existing overlay.

1. **Identify the trigger.** For each click, shortcut or automatic event, choose a source, a nearby fallback anchor and a focus destination. Save the identity of the trigger so you can find it again after a layout change. [Triggers and return behavior](docs/ui-interaction/patterns.md)
2. **Match the first frame.** Start with the trigger’s position, size, and outline. When a button opens into a dialog, hide and disable the original button. Fade out the temporary label on the shell. The visible dialog title must match the button text exactly. Keep a dropdown trigger available so it can close the menu. [Opening and return rules](docs/ui-interaction/motion.md)
3. **Measure again on close.** If the trigger moves during the return, redirect the animation from its current frame using the remaining time. Use the fallback if the trigger disappears. If neither is visible, shrink the window toward its center and fade out. [Motion tokens](docs/ui-interaction/tokens.json)
4. **Handle dismissal and focus.** `Esc` closes the top layer. Keep the page locked until a modal finishes returning. When an outside click or `Tab` dismisses a menu, preserve focus on the new target. [Dismissal by input method](docs/ui-interaction/patterns.md#pat-002--按输入方式确定关闭范围)
5. **Check the handoff.** Compare the first frame, an interrupted frame, the final animated frame and the first static frame. Repeat with reduced motion and check that the trigger, focus and background interaction recover together. [Acceptance checklist](docs/ui-interaction/porting.md)

| Motion | Duration | What to look for |
| --- | ---: | --- |
| Open | 400 ms | `cubic-bezier(.34, 1.2, .64, 1)`. The backdrop settles first. |
| Return | 300 ms | `ease-out`. A moving target keeps the original deadline. |
| Numeric change | 600 ms per digit by default | Changing digits start in sequence, blur briefly and settle. [Rapid updates](docs/ui-interaction/motion.md#连续快速变化) speed up the roll to as little as 120 ms per digit. |
| Switch on the site | 200 ms | The thumb slides as ✓ and × fade in and out. |

### Instructions for an AI coding assistant

Add this paragraph to your project's `AGENTS.md`. See the [example in this repository](AGENTS.md).

> Before changing an in-page overlay, read `docs/ui-interaction/README.md`. Identify the trigger, a visible fallback anchor and the focus destination. Keep the existing styling. Apply the rules for opening, returning, handling interruptions and reducing motion. Check each item in `docs/ui-interaction/porting.md` and report what you verified and what remains untested.

## Read offline

Open [`index.html`](index.html) with the [`site/`](site/) directory beside it. Both languages, the reader, timing curves, digit transitions and setup checklist work offline. The full reference documents on GitHub are in Chinese and require a connection to open online.

[MIT License](LICENSE) · [Site source](index.html) · [Motion rules](docs/ui-interaction/motion.md)
