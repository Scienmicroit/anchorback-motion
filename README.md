# Anchorback Motion

**简体中文** · [English](README.en.md)

**「从哪来，回哪去」**

Anchorback Motion 是一套开源的网页交互动效规范。弹窗从触发它的按钮展开。即使按钮移动了，弹窗也会收回到它的最新位置，再把键盘焦点交还给它。

[互动官网](https://scienmicroit.github.io/anchorback-motion/) · [开合曲线](https://scienmicroit.github.io/anchorback-motion/#timing) · [数字的交接](https://scienmicroit.github.io/anchorback-motion/#numbers) · [动效规范](docs/ui-interaction/README.md) · [验收清单](docs/ui-interaction/porting.md)

[![Anchorback Motion 官网首屏，点击进入互动介绍](docs/media/overview.png)](https://scienmicroit.github.io/anchorback-motion/)

## 读规范时，亲手试一次回位

在[官网](https://scienmicroit.github.io/anchorback-motion/)点击 **阅读规范**。窗口从按钮展开后，选择 **将入口固定到页首**，再按 `Esc`。窗口会收回到页首，键盘焦点也会到达那里。再打开一次，就能把入口移回正文。

[![阅读窗口从正文展开，关闭时回到页首的新入口，实录慢放](docs/media/reader.gif)](https://scienmicroit.github.io/anchorback-motion/)

读到「多层浮层」时，打开 **查看关闭范围**，再进入 **键盘与焦点**。按一次 `Esc` 只返回上一层，选择「返回规范正文」会同时收起两层。「结束阅读」会让所有层回到最初的入口。

## 在官网查看动效

- 打开页首的 **目录** 跳到[开合的节奏](https://scienmicroit.github.io/anchorback-motion/#timing)。用方向键选择章节，按 `Esc` 或点击外部收起菜单。
- 切换「展开」和「收回」，观察时长和缓动曲线。拖动「时间点」定位到某一毫秒。将「倍速」调到 0.25× 后再播放，就能看清曲线如何越过终点又回稳。倍速只影响曲线。
- 切换「减少动效」，重新打开规范，确认回位、焦点归还和背景解锁仍然完成。
- 在[快速接入](https://scienmicroit.github.io/anchorback-motion/#start)打开「核对接入步骤」。可保留自查面板边读边勾选，滚动页面后关闭，观察入口移出视口时的回位方式。

### 数字的交接

[![官网数字实录，保留位、进退位、新增与移除数字的双向变化](docs/media/digits.gif)](https://scienmicroit.github.io/anchorback-motion/#numbers)

点击[数字的交接](https://scienmicroit.github.io/anchorback-motion/#numbers)中的任一读数，再点一次反向播放。比较 `100 ⇄ 10` 和 `99 ⇄ 100`。前者保留开头的两位，后者让新旧数字分组错峰。过渡结束时，保留位的间距和基线保持稳定。

## 接入已有项目

这套规范适用于应用在同一页内绘制的弹窗、菜单、抽屉和可开合面板，也涵盖数字、开关和滑块。你可以保留现有组件和样式。仓库提供规则、JSON 参数和官网的原生 HTML 实现，无需安装运行时依赖。系统或浏览器直接绘制的控件沿用平台行为。

```sh
git clone https://github.com/Scienmicroit/anchorback-motion.git
cd anchorback-motion
```

也可以[下载源码](https://github.com/Scienmicroit/anchorback-motion/archive/refs/heads/main.zip)后解压。将 [`docs/ui-interaction/`](docs/ui-interaction/) 复制到你的项目，先选一个已有的浮层接入。

1. **记录来源。** 为点击、快捷键或自动打开分别确定真实入口、同区域备用锚点和关闭后的焦点目标。保存入口标识，便于布局改变后重新查找。[来源与回位](docs/ui-interaction/patterns.md)
2. **让外壳接管入口。** 展开首帧对齐入口的位置、尺寸和轮廓。按钮展开为弹窗时，隐藏并禁用原按钮。外壳上的临时文字逐渐淡出，弹窗标题必须原样显示按钮文字。下拉菜单保留原位按钮，方便再次点击收起。[开合规则](docs/ui-interaction/motion.md)
3. **收回时重新测量。** 入口途中再次移动，就从当前画面改向，沿用剩余时间。入口不可见时改用备用锚点，两者都不可见时向窗口中心缩小并淡出。[参数文件](docs/ui-interaction/tokens.json)
4. **确定关闭范围与焦点。** `Esc` 只关最上层。模态窗口回位完成后才解锁背景。菜单因外部点击或 `Tab` 关闭时，保留新目标的焦点。[按输入方式处理关闭](docs/ui-interaction/patterns.md#pat-002--按输入方式确定关闭范围)
5. **逐帧验收。** 对照[验收清单](docs/ui-interaction/porting.md)，检查首帧、中断帧、末帧和静态首帧。开启减少动效，复查入口恢复、焦点与背景解锁。

| 动效 | 时长 | 缓动或交接方式 |
| --- | ---: | --- |
| 展开 | 400 ms | `cubic-bezier(.34, 1.2, .64, 1)`，遮罩提前到位 |
| 收回 | 300 ms | `ease-out`，中途改向不重置时长 |
| 数字滚动 | 每位默认 600 ms | 变化位依次启动，短暂虚化后回稳。[连续变化时自动加速](docs/ui-interaction/motion.md#连续快速变化)，最快每位 120 ms |
| 官网开关切换 | 200 ms | 圆点滑动并切换 ✓ 与 × |

### 交给 AI 编程助手

将下面这段追加到项目的 `AGENTS.md`，也可以参考[本仓库的写法](AGENTS.md)。

> 修改同一页面内的应用浮层前，请先读 `docs/ui-interaction/README.md`。确定入口、可见备用锚点和关闭后的焦点目标。遵循现有组件样式，按规范实现展开、回位、中断和减少动效。逐项核对 `docs/ui-interaction/porting.md`，说明已验证的行为和未覆盖的情况。

## 离线阅读

解压仓库后直接打开 [`index.html`](index.html)，保留同级的 [`site/`](site/) 目录。官网的中英文介绍、规范阅读、曲线、数字和接入自查都可以离线使用。查看 GitHub 上的完整文档需要联网。

[MIT 许可证](LICENSE) · [官网源码](index.html) · [全部动效规则](docs/ui-interaction/motion.md)
