# Anchorback Motion

**「从哪来，回哪去」**

A motion specification for overlays that open from a trigger and return to its latest visible position.

同一标签页内由应用呈现的浮层，从打开它的入口或关联锚点展开，关闭时收回到同一来源。回位即恢复入口，并按浮层语义处理焦点。

查看[完整规范](docs/ui-interaction/README.md)和[验收清单](docs/ui-interaction/porting.md)。

## 演示

下载 HTML 文件后直接在浏览器中打开。

- [正常版](demo.html) 每层默认展开 400 ms，收回 300 ms。
- [慢放版](demo-slow.html) 展开 12 秒，收回 9 秒，支持暂停和逐帧查看。
