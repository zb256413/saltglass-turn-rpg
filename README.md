# 盐镜行旅

**Three.js r180 · 回合制 RPG · 专家题 · ClawHunt #15272**

花房前只剩一只生命 46 的风鳐。银栎能打 21，也能打 12。点 [打开游戏](index.html) 后选「试一招」，看看哪条路能把幼苗送到终点。离线文件可独立保存。若网页托管方只显示源代码，请下载文件再用浏览器打开。

![盐阶渡口，三名队员隔着潮水面对盐螯和针冕](evidence/desktop.png)

## 先做一次短复验

解压整包。在根目录打开终端，依次运行 `node tests/check.mjs` 和 `node tests/fork.mjs`。第一条检查文件是否齐全且与清单一致，第二条重放两组决策，比较四个结局。无需安装 npm 依赖。可先打开 [分歧处的画面](evidence/hinge.png) 和 [判定方法](play.md)，再用游戏里的「试一招」核对。

如需从 Git 获取，在克隆时使用 `git -c core.autocrlf=false clone` 后接仓库地址，或直接解压交付正文的固定提交 ZIP。文件清单逐字节核对，签出时自动把 LF 转为 CRLF 会使校验值变化。

## 两种用法

**分发题目**　把 [原始需求](brief.md) 和 [starter](starter/) 交给作答者，保留其内的第三方许可。另附 [权利说明](rights.md) 中的适用条款。`starter` 是能独立运行的舞台练习册，可以选场景、切角色、改湿排、预览攻击。它不含参考答案。`shared/book.mjs` 固定了角色、数值、补给和敌方预告。`sketch.mjs` 示范如何把队员列表和水面交给 `shared/stage.mjs`。

**验收成品**　打开根目录 `index.html` 可直接玩完整游戏，无需外网、账号或安装包。也可启动 [final](final/) 检查模块源码。先读 [短试炼与八项评分](play.md)，再按 [逐步攻略](walkthrough.md) 从渡口走到结局。其他工程的实现可按画面和规则判分。下方自动化脚本针对随包参考工程的模块和界面。

## 运行环境

实测 Windows x64、Node.js 24.19.0、Chrome for Testing 159.0.8154.112、WebGL 2、系统中文字体。需浏览器支持 ES 模块、WebGL 2 和 Canvas。离线版还需允许本地 HTML 加载内嵌脚本与 Blob 模块。浏览器策略禁止时，请用下一节的本机启动方式。窄屏在浏览器模拟尺寸下验收。

使用 Node.js 24.19.0 在**包根目录**开终端任选一条。静态服务仅监听本机，按 Ctrl+C 停止。显示的本机地址只用于本地运行。访问终端打印的地址即可，端口占用时可另选固定端口或传入 `0` 以自动分配。

```text
node starter/serve.mjs 4261
node final/serve.mjs 4260
```

无需 npm 安装或编译。分别只保留 `starter` 或 `final` 时也可进入对应目录，运行 `node serve.mjs`。直接双击两个子目录的 `index.html` 可能遇到本机模块加载限制。只有根目录的 HTML 是独立文件。

浏览器按当前来源保存行旅。更换浏览器、端口、主机名或离线文件位置可能看到另一份记录。要长期保存建议固定本机端口。浏览器不允许写入时会显示提示。试炼离开后返回原进度。一个来源只保留一份当前行旅，避免多页同时玩。无多人联机、远端存储、数据库、音乐或付费服务。

## 复验命令

所有命令在包根目录运行。第一组只依赖随包文件和 Node 标准库，不写入源工程。若从 Git 获取，请保持 LF 和文件字节不变，防止换行转换影响清单。`tests/check.mjs` 对照 [SHA256SUMS.txt](SHA256SUMS.txt) 核对所有列出的交件。包外的提交号或压缩包摘要可供另行比对。

```text
node tests/check.mjs
node tests/fork.mjs
node bundle.mjs --verify
node tests/serve.mjs
node tests/accept.mjs
node tests/opening.mjs
node tests/faults.mjs
node tests/guide.mjs
node tests/balance.mjs
```

| 对应项目 | 结果怎么读 |
|---|---|
| 完整性与入口 | `SHA256 PASS`，单文件与 11 个模块重建结果一致，两个静态服务的响应内容与磁盘一致 |
| 回合与保存 | 30 组通过，含 8 条完整路线。420 条指令的每个非空前缀分别保存、读回并重放。`tests/routes.json` 存全部输入 |
| 首轮穷举 | 单独写出的首轮计算核对 8,237 个过程节点、6,942 条落定走法和 661 组不同的下一轮记录。换位顺序按无序对去重。此结论仅限第一战第一轮 |
| 故障试验 | 在新建临时副本分别改变 24 条规则，原版先通过，24 个错误各触发指定测试中的断言。结束后清除该临时副本 |
| 攻略与平衡 | 重算 109 行操作表。五组参数各 432 次固定策略，重算 2,160 次结果并比对 `tests/balance.json`。具体数字与适用范围见 [开发记录](development.md) |

如需重建可玩的独立文件，用 `node bundle.mjs review.html`。写入路径不可已存在。核验时直接用 `--verify`，无需另建文件。

### 可选浏览器回归

[原始输出](evidence/tests.txt) 包括本题的 GUI 复跑。复现时可用 Python 3.12.10 和 Playwright 1.52.0，自备兼容的 Chromium 浏览器。交付复验使用已安装的 Chrome for Testing。只在需要安装可选工具时才需要另行取得它们。在 Windows PowerShell 中运行以下命令。第一行粘贴自己已安装的浏览器主程序的绝对路径，无需引号。

```powershell
$env:SALTGLASS_EXE = Read-Host "Path to chrome.exe"
$env:SALTGLASS_SW = "1"
node tests/serve.mjs --visual
```

`SALTGLASS_SW` 只用于隔离的无界面测试浏览器，指定软件 WebGL。测试硬件图形环境时可不设。`SALTGLASS_EXE` 优先于通道名。若已配好 Playwright 的 Chromium，可不设这两个变量。系统 Edge 为可选通道，清空 `SALTGLASS_EXE` 后再设 `SALTGLASS_CHANNEL` 为 `msedge`。若品牌通道启动后退出，先查看报错，再使用独立测试浏览器。默认从 PATH 找 `python`，如需指定解释器，请将 `SALTGLASS_PY` 设为其可执行文件路径。不要使用 Python 优化模式。需要另存本次截图时，可将 `SALTGLASS_EVIDENCE` 指到包外新建的空目录。脚本只会新建截图，不覆盖旧图。

该脚本启动临时本机服务与全新浏览器上下文，检查七类模型、四景、被禁用的本地存储、错误存档、键盘通关、失败重试、窄屏点击、断网单文件与双结局。禁止访问包外网络。不同图形环境和字体可能产生像素差异，画面按可见性与功能核验，无须比较像素摘要。

## 复核入口

| 内容 | 可打开的证据 |
|---|---|
| 起始工程与布局 | [素材练习册](evidence/starter.png) · [桌面首屏](evidence/desktop.png) · [竖屏首屏](evidence/compact.png) · [双排连闪](evidence/mobile.png) |
| 行旅进度 | [营地](evidence/camp.png) · [第 46 步](evidence/hinge.png) |
| 仅改一个决定 | [连闪预览](evidence/arc.png) · [团灭](evidence/lost.png) · [封流预览](evidence/seal.png) · [通关](evidence/won.png) |
| 来源 | [设计与 AI 开发记录](development.md) · [权利说明](rights.md) · [引擎许可](final/vendor/three-LICENSE.txt) |
