# Anchorback Motion

[简体中文](README.md) · **English**

**Back to where it came from.** · 「从哪来，回哪去」

Anchorback Motion is a motion specification for dialogs, dropdown menus, drawers, and collapsible panels that your app displays on the same page. Each overlay opens from the control that triggered it or from a related anchor. If the trigger moves, the overlay returns to its latest visible position when it closes. The app then restores the trigger and moves focus to the appropriate control.

This repository includes the specification, motion parameters, and two standalone HTML demos that work offline.

## Run the demos

On GitHub, choose **Code → Download ZIP** and extract the archive. You can also clone the repository with Git.

```sh
git clone https://github.com/Scienmicroit/anchorback-motion.git
cd anchorback-motion
```

Open either HTML file directly in your browser. No installation or local server is required. Keep both files in the same directory so you can switch between them using the link in the upper-right corner.

- [Normal speed · `demo.html`](demo.html) — Overlays open in 400 ms and close in 300 ms.
- [30× slow motion · `demo-slow.html`](demo-slow.html) — Overlays open in 12 seconds and close in 9 seconds. Select **暂停** (Pause) before opening or closing an overlay. Use **上一帧** (Previous frame) and **下一帧** (Next frame) to inspect the transition.

### What to try

The demos use Chinese labels. The steps below include the exact labels so you can find each control.

| Scenario | Steps and expected behavior |
| --- | --- |
| Continuous and stepped zoom | Drag the slider below the photo and watch the zoom readout roll with each change. Select **分档** (Stepped) in the upper-left corner of the photo. The slider snaps as it approaches each of the five marked stops. Use the arrow keys to move one stop at a time, or click the zoom readout to reset it. |
| Rolling digits | Select 07:20, 07:30, and 07:40 below the tide chart. As the tide rises from 2.18 m to 2.34 m, the changing digits roll up. Select the times in reverse order to see them roll down. In the slow demo, pause at 07:40 and select 07:30. Step through the 43 frames of 2.34 → 2.22 to see the first digit start slightly ahead of the second. Each digit blurs, changes, and settles with a slight bounce. |
| Moving the trigger during a return | In the slow demo, select **打开北岬档案** (Open the North Cape archive), then **移至复核栏** (Move to review) and **归档** (File away). While the panel is closing, select **移至现场栏** (Move to field). The panel changes course from its current position and lands on the relocated trigger. |
| Closing nested overlays from the middle | Select **打开北岬档案** (Open the North Cape archive), **查看潮位读数** (View tide readings), then **查看原始采样** (View raw samples). Use the close button in the upper-right corner of the **潮位读数** (Tide readings) panel. Both child panels return together to **查看潮位读数**. The archive stays in place. |
| Hidden trigger | Open the archive, select **暂时隐藏档案入口** (Hide the archive trigger), and close the panel. It returns to the fallback anchor. Restore the trigger and repeat, this time also selecting **再隐藏备用锚点** (Hide the fallback anchor too) before closing. The panel shrinks toward its center and fades out over 300 ms at normal speed or 9 seconds in slow motion. |
| Menu and photo preview | Open **筛选记录** (Filter records). Try pressing `Tab`, clicking outside, and selecting an item. Check which overlay closes and where focus goes each time. Select **查看原图** (View full-size photo). The background finishes dimming before the dialog finishes opening. The page becomes interactive again once the dialog has returned to its trigger. |
| Reduced motion | Turn on **减少动效** (Reduce motion) in the archive controls. Repeat the opening, closing, and nested dismissal steps. Each interaction reaches its final state immediately and moves focus to the same destination as before. |

## Use Anchorback Motion in your project

The specification and acceptance checklist linked below are in Simplified Chinese.

1. **Choose the overlays to adapt.** Start with an existing dialog, menu, drawer, or panel. For each way it can open, including clicks, keyboard shortcuts, and automatic events, identify the trigger or a visible related anchor. Leave browser and operating system controls to the platform. [Triggers and return behavior](docs/ui-interaction/patterns.md)
2. **Track the trigger and animate the overlay.** Match the first frame to the trigger’s position and size. Measure the same trigger again when closing. If it is no longer visible, use a visible fallback anchor in the same area. Use the default opening and closing durations of 400 ms and 300 ms with their respective easing curves. [Motion specification](docs/ui-interaction/motion.md) · [Motion parameters](docs/ui-interaction/tokens.json)
3. **Define dismissal and focus behavior.** Decide which layers close and where focus moves on `Esc`, outside clicks, `Tab`, and menu selection. Keep the background locked until a modal finishes returning. With reduced motion enabled, apply the final state immediately, restore the trigger, and move focus as usual. [Dismissal rules by input method](docs/ui-interaction/patterns.md#pat-002--按输入方式确定关闭范围)
4. **Run the acceptance checks.** Cover moving triggers, fallback anchors, interrupted transitions, nested dismissal, and reduced motion. Use the slow demo to compare the first frame, the frame where direction changes, and the final frame. [Acceptance checklist](docs/ui-interaction/porting.md)

### Instructions for AI coding assistants

Copy `docs/ui-interaction/` into your project and add the following paragraph to its existing `AGENTS.md`. This keeps the specification and motion parameters alongside your project code. [Specification overview](docs/ui-interaction/README.md) · [Example instructions](AGENTS.md)

> Before changing an overlay that the app displays on the same page, read `docs/ui-interaction/README.md`. Identify its trigger, a visible fallback anchor, and the control that should receive focus when the overlay closes. Follow the specification for opening, closing, and reduced motion. Before delivery, check each item in `docs/ui-interaction/porting.md`.
