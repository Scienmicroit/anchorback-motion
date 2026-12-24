# Anchorback Motion

**简体中文** · [English](README.en.md)

**「从哪来，回哪去」**

Anchorback Motion 是一套开源的网页交互动效规范。弹窗从触发它的按钮展开。即使按钮移动了，弹窗也会收回到它的最新位置，再把键盘焦点交还给它。

[互动官网](https://scienmicroit.github.io/anchorback-motion/) · [正常版](https://scienmicroit.github.io/anchorback-motion/demo.html) · [30 倍慢放](https://scienmicroit.github.io/anchorback-motion/demo-slow.html) · [动效规范](docs/ui-interaction/README.md) · [验收清单](docs/ui-interaction/porting.md)

[![Anchorback Motion 官网首屏，点击进入互动介绍](docs/media/overview.png)](https://scienmicroit.github.io/anchorback-motion/)

## 读规范时，亲手试一次回位

在[官网](https://scienmicroit.github.io/anchorback-motion/)点击 **阅读规范**。窗口从按钮展开后，选择 **将入口固定到页首**，再按 `Esc`。窗口会收回到页首，键盘焦点也会到达那里。再打开一次，就能把入口移回正文。

在[开合的节奏](https://scienmicroit.github.io/anchorback-motion/#timing)切换「展开」和「收回」。曲线上的点按实际时长运行，读数只有百位滚动。打开「减少动效」再试一次，页面会直接显示终态，焦点仍会回到入口。

<details>
<summary>观看窗口从正文展开、回到页首的慢速录屏</summary>

![实录慢放，阅读窗口回到页首的新入口](docs/media/reader.gif)

</details>

## 接入已有项目

这套规范适用于应用在同一页内绘制的弹窗、菜单、抽屉和可开合面板，也涵盖数字、开关和滑块。你可以保留现有组件和样式。仓库提供规则、JSON 参数和原生 HTML 示例，无需安装运行时依赖。系统或浏览器直接绘制的控件沿用平台行为。

```sh
git clone https://github.com/Scienmicroit/anchorback-motion.git
cd anchorback-motion
```

也可以[下载源码](https://github.com/Scienmicroit/anchorback-motion/archive/refs/heads/main.zip)后解压。将 [`docs/ui-interaction/`](docs/ui-interaction/) 复制到你的项目，先选一个已有的浮层接入。

1. **记录来源。** 为点击、快捷键或自动打开分别确定真实入口、同区域备用锚点和关闭后的焦点目标。保存入口标识，便于布局改变后重新查找。[来源与回位](docs/ui-interaction/patterns.md)
2. **让外壳接管入口。** 展开首帧对齐入口的位置、尺寸和轮廓，文字逐渐淡出。弹窗展开后隐藏并禁用原按钮。下拉菜单则保留原位按钮，方便再次点击收起。[开合规则](docs/ui-interaction/motion.md)
3. **收回时重新测量。** 入口途中再次移动，就从当前画面改向，沿用剩余时间。入口不可见时改用备用锚点，两者都不可见时向窗口中心缩小并淡出。[参数文件](docs/ui-interaction/tokens.json)
4. **确定关闭范围与焦点。** `Esc` 只关最上层。模态窗口回位完成后才解锁背景。菜单因外部点击或 `Tab` 关闭时，保留新目标的焦点。[按输入方式处理关闭](docs/ui-interaction/patterns.md#pat-002--按输入方式确定关闭范围)
5. **逐帧验收。** 对照[验收清单](docs/ui-interaction/porting.md)，检查首帧、中断帧、末帧和静态首帧。开启减少动效，复查入口恢复、焦点与背景解锁。

| 动效 | 时长 | 缓动或交接方式 |
| --- | ---: | --- |
| 展开 | 400 ms | `cubic-bezier(.34, 1.2, .64, 1)`，遮罩提前到位 |
| 收回 | 300 ms | `ease-out`，中途改向不重置时长 |
| 数字滚动 | 每位 600 ms | 仅变化位依次启动，短暂虚化后回稳 |
| 演示中的开关切换 | 200 ms | 圆点滑动并切换 ✓ 与 × |

### 交给 AI 编程助手

将下面这段追加到项目的 `AGENTS.md`，也可以参考[本仓库的写法](AGENTS.md)。

> 修改同一页面内的应用浮层前，请先读 `docs/ui-interaction/README.md`。确定入口、可见备用锚点和关闭后的焦点目标。遵循现有组件样式，按规范实现展开、回位、中断和减少动效。逐项核对 `docs/ui-interaction/porting.md`，说明已验证的行为和未覆盖的情况。

## 用完整示例验证细节

解压后可直接打开 [`demo.html`](demo.html) 或 [`demo-slow.html`](demo-slow.html)。两版均可离线运行，放在同一目录可互相切换。慢放版展开 12 秒、收回 9 秒。先点「暂停」，再触发操作，用「上一帧」「下一帧」检查过渡。

[![录自慢放版的五组数字增减位，点击打开可交互示例](docs/media/digits.gif)](https://scienmicroit.github.io/anchorback-motion/demo.html#counts)

在[数位增减](https://scienmicroit.github.io/anchorback-motion/demo-slow.html#counts)点击「全部播放」，再点一次反向播放。切换左对齐、居中、右对齐，观察 `100 → 10` 的保留位与 `67 → 1242` 的新增位。末帧切回静态文本时，字间距和基线应保持不变。

| 试什么 | 操作与预期 |
| --- | --- |
| [途中改向](https://scienmicroit.github.io/anchorback-motion/demo-slow.html#archive) | 打开北岬档案，点「移至复核栏」「归档」。收回途中点「移至现场栏」，确认浮层改向且按时抵达。 |
| [嵌套关闭](https://scienmicroit.github.io/anchorback-motion/demo.html#archive) | 打开北岬档案，依次查看潮位读数和原始采样。关闭中间的潮位读数层，两层同时回到「查看潮位读数」，档案留在原位。 |
| 锚点消失 | 分别隐藏档案入口、隐藏入口与备用锚点后关闭。对比回到备用锚点与原地缩小淡出的区别。 |
| 菜单与预览 | 打开「筛选记录」，试用 `Tab`、外部点击和选中菜单项。打开「查看原图」，检查背景何时锁定和恢复。 |
| 滑块与读数 | 拖动照片下方的变焦滑块，切换「分档」，观察五个档位标记。移动满相邻档距的 70% 时吸附，方向键逐档调整，点击倍率复位。 |
| 数字错峰 | 从 07:40 切到 07:30，观察 2.34 变为 2.22。慢放版第 6 帧十分位先虚化，第 13 帧百分位交接，第 43 帧整组回稳。 |
| 减少动效 | 在归档台开启「减少动效」，重复嵌套关闭。确认直接到达终态，只完成一次焦点交接。 |

[MIT 许可证](LICENSE) · [官网源码](index.html) · [全部动效规则](docs/ui-interaction/motion.md)
