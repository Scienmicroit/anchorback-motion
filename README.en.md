# Anchorback Motion

[简体中文](README.md) · **English**

**Back to where it came from.** · 「从哪来，回哪去」

Anchorback Motion is an open-source motion specification for the web. A dialog opens from the button that triggered it. Even if the button moves, the dialog returns to its latest position and gives it keyboard focus.

[Interactive site](https://scienmicroit.github.io/anchorback-motion/?lang=en) · [Live demo](https://scienmicroit.github.io/anchorback-motion/demo.html) · [30× slower](https://scienmicroit.github.io/anchorback-motion/demo-slow.html) · [Specification](docs/ui-interaction/README.md) · [Checklist](docs/ui-interaction/porting.md)

[![Anchorback Motion homepage. Open the interactive introduction.](docs/media/overview-en.png)](https://scienmicroit.github.io/anchorback-motion/?lang=en)

## Try the rule while you read it

On the [project site](https://scienmicroit.github.io/anchorback-motion/?lang=en), choose **Read the spec**. Select **Pin the trigger to the header**, then press `Esc`. Watch the reader return to the header. Keyboard focus follows it there. Open it again to move the button back.

Switch between **Open** and **Return** under [The timing of a return](https://scienmicroit.github.io/anchorback-motion/?lang=en#timing). The dot traces each easing curve in real time. Only the hundreds digit rolls as the duration changes. Turn on **Reduce motion** and try the reader again. It closes immediately and still restores focus.

<details>
<summary>Watch a slow recording of the reader returning to the header</summary>

![The reader opens from the body of the page and returns to the button in the header.](docs/media/reader.gif)

</details>

## Use it in an existing project

The specification covers dialogs, menus, drawers and collapsible panels that an application renders on the same page. It also covers numeric changes, switches and sliders. Keep your components and styling. The rules, JSON tokens and plain HTML examples require no runtime dependencies. Leave browser and system controls to the platform.

```sh
git clone https://github.com/Scienmicroit/anchorback-motion.git
cd anchorback-motion
```

You can also [download the source](https://github.com/Scienmicroit/anchorback-motion/archive/refs/heads/main.zip) and unzip it. Copy [`docs/ui-interaction/`](docs/ui-interaction/) into your project. Start with one existing overlay.

1. **Identify the trigger.** For each click, shortcut or automatic event, choose a source, a nearby fallback anchor and a focus destination. Save the identity of the trigger so you can find it again after a layout change. [Triggers and return behavior](docs/ui-interaction/patterns.md)
2. **Match the first frame.** Start with the trigger’s position, size and outline. Fade out its label. Hide and disable the original button while a dialog is open. Keep a dropdown trigger available so it can close the menu. [Opening and return rules](docs/ui-interaction/motion.md)
3. **Measure again on close.** If the trigger moves during the return, redirect the animation from its current frame using the remaining time. Use the fallback if the trigger disappears. If neither is visible, shrink the window toward its center and fade out. [Motion tokens](docs/ui-interaction/tokens.json)
4. **Handle dismissal and focus.** `Esc` closes the top layer. Keep the page locked until a modal finishes returning. When an outside click or `Tab` dismisses a menu, preserve focus on the new target. [Dismissal by input method](docs/ui-interaction/patterns.md#pat-002--按输入方式确定关闭范围)
5. **Check the handoff.** Compare the first frame, an interrupted frame, the final animated frame and the first static frame. Repeat with reduced motion and check that the trigger, focus and background interaction recover together. [Acceptance checklist](docs/ui-interaction/porting.md)

| Motion | Duration | What to look for |
| --- | ---: | --- |
| Open | 400 ms | `cubic-bezier(.34, 1.2, .64, 1)`. The backdrop settles first. |
| Return | 300 ms | `ease-out`. A moving target keeps the original deadline. |
| Numeric change | 600 ms per digit | Changing digits start in sequence, blur briefly and settle. |
| Switch in the demos | 200 ms | The thumb slides as ✓ and × fade in and out. |

### Instructions for an AI coding assistant

Add this paragraph to your project's `AGENTS.md`. See the [example in this repository](AGENTS.md).

> Before changing an in-page overlay, read `docs/ui-interaction/README.md`. Identify the trigger, a visible fallback anchor and the focus destination. Keep the existing styling. Apply the rules for opening, returning, handling interruptions and reducing motion. Check each item in `docs/ui-interaction/porting.md` and report what you verified and what remains untested.

## Inspect the full examples

Open [`demo.html`](demo.html) or [`demo-slow.html`](demo-slow.html) directly in a browser. Both work offline. Keep them together to switch between them. The slow demo opens in 12 seconds and returns in 9. Select **暂停** (pause) before an action, then use **上一帧** (previous frame) or **下一帧** (next frame). The demos and detailed reference documents are in Chinese.

[![Five recorded digit-count changes. Open the interactive examples.](docs/media/digits.gif)](https://scienmicroit.github.io/anchorback-motion/demo.html#counts)

Under [digit-count changes](https://scienmicroit.github.io/anchorback-motion/demo-slow.html#counts), select **全部播放** (play all) twice to see both directions. Compare left, center and right alignment. Watch the retained digits in `100 → 10` and the new ones in `67 → 1242`. Spacing and baseline should stay fixed as the last frame gives way to static text.

| Try | Steps and expected result |
| --- | --- |
| [Moving trigger](https://scienmicroit.github.io/anchorback-motion/demo-slow.html#archive) | Open **打开北岬档案**, select **移至复核栏** (move to review), then **归档** (file). During the return, select **移至现场栏** (move to field). The panel turns and arrives on time. |
| [Nested panels](https://scienmicroit.github.io/anchorback-motion/demo.html#archive) | Open **打开北岬档案**, **查看潮位读数** (tide readings), then **查看原始采样** (raw samples). Close the middle panel. Both inner panels return to its trigger together while the parent stays open. |
| Missing anchors | Use **暂时隐藏档案入口** to hide the trigger. Repeat with the fallback hidden too. Compare the return to a fallback with the centered shrink and fade. |
| Menu and preview | Open **筛选记录** (filter records). Try `Tab`, an outside click and an item selection. Open **查看原图** (full image) to check when the background locks and unlocks. |
| Slider | Drag the zoom slider below the photo. Select **分档** (stepped). The five stops are marked. Travel 70% of an interval to snap to the next stop. Arrow keys move one step. Select the zoom value to reset. |
| Staggered digits | Switch from 07:40 to 07:30 to change 2.34 to 2.22. The tenths digit blurs by frame 6, the hundredths change at frame 13 and both settle by frame 43. |
| Reduced motion | Enable **减少动效** at the archive desk. Close nested panels again and check that focus moves once, immediately. |

[MIT License](LICENSE) · [Site source](index.html) · [Motion rules](docs/ui-interaction/motion.md)
