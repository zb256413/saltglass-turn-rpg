# 盐镜行旅　来源登记与权利说明

适用范围为 ClawHunt #15272，B2 Three.js 回合制 RPG #06260，一道题。交付署名 PaperGrid AI Studio。具体版本由交付正文的提交号及本包 [逐文件摘要](SHA256SUMS.txt) 确认。本文随交付供核对，未签章，不构成接收或付款凭据。

## 本单制作

买方指定引擎、体裁、难度及验收形式。游戏内人物、情节、开发委托和数据均为新设计和虚构。交付方使用 OpenAI 编程代理参与题面构思、造型、机制、实现、测试、试玩与修订。没有从既有商业游戏提取人物、音轨、模型、关卡或剧本。没有向外包方采购美术，未使用照片、现实生产记录、个人资料、已登录会话或有效凭证。

| 编号 | 文件或内容 | 来自哪里，如何追踪 |
|---|---|---|
| S1 | `brief.md`、`README.md`、`play.md`、`development.md`、`rights.md` | 交付方为本题撰写。设计版本与试验依据见 [开发记录](development.md) |
| S2 | 两份 `shared/book.mjs` | 本题角色、技能、数值、台词、场景、补给与遗物设计。两工程字节相同 |
| S3 | 两份 `shared/forms.mjs`、`cast.mjs`、`bay.mjs`、`stage.mjs` | 交付方用几何体、曲线、材质、着色与程序运动构建舞台、七类模型及场景。在本机调用表中 T1 引擎绘制 |
| S4 | 两份 `mark.svg`、`starter/index.html`、`starter/sketch.mjs`、`final/index.html`、`final/ink.mjs`、`final/deck.css` | 本题标志、内嵌矢量图标、头像、排版与预览控制。字体由浏览器在本机选择，无字体文件。无音频、背景音乐或配音 |
| S5 | `final/rules.mjs`、`play.mjs`、`case.mjs`，两份 `serve.mjs` 和根目录 `bundle.mjs` | 本题专用回合逻辑、界面交互、案例回放、静态启动器和离线打包代码 |
| S6 | `tests/`、`walkthrough.md`、`evidence/` | 本题自行编写的检查程序与操作，平衡表和攻略由程序生成。十张图为本题在隔离浏览器中的直接截图。实测输出见 [记录](evidence/tests.txt)，不含真人试玩数据 |
| T1 | 两个 `vendor/` 中的 `three.core.min.js`、`three.module.min.js` 及 `three-LICENSE.txt` | Three.js 0.180.0 上游原件。MIT 许可。两套工程均原样保留版权与许可 |
| M1 | 根目录 `index.html` | 由 `bundle.mjs` 组合 S2–S5 和 T1。含两个压缩模块及完整 MIT 文本，许可位于 `three-notice` 节点，源代码在 `modules` 节点。用 `node bundle.mjs --verify` 重建并逐字节比较 |
| M2 | `SHA256SUMS.txt` | 全包文件的相对路径和 SHA-256，自身除外。仅作为交付完整性记录 |

## T1 第三方代码

从 [npm three 0.180.0 元数据](https://registry.npmjs.org/three/0.180.0) 所列 [源包](https://registry.npmjs.org/three/-/three-0.180.0.tgz) 读取 `package/build/three.core.min.js`、`package/build/three.module.min.js` 和 `package/LICENSE`。来源完整性值如下。

```text
sha512-o+qycAMZrh+TsE01GqWUxUIKR1AL0S8pq7zDkYOQw8GqfX8b8VoCKYUoHbhiX5j+7hr8XsuHDVU6+gkQJQKg9w==
```

完整许可见 [starter 副本](starter/vendor/three-LICENSE.txt)、[final 副本](final/vendor/three-LICENSE.txt) 与 [上游 r180 LICENSE](https://github.com/mrdoob/three.js/blob/r180/LICENSE)。可对照 `tests/accept.mjs` 的 R1.1 和随包清单。引擎代码仍按原许可使用、修改与分发。复制或分发该软件或实质部分时须保留其版权和许可文本。交付方不对引擎主张独占权。需要把第三方实现与题目数据分开时，可从 `brief.md` 和两个工程的自制源文件取样，排除 `vendor/` 和根目录的合成文件，运行时仍需保留引擎。

## 制作与复验工具

接收者可自备 [Node.js 24.19.0](https://github.com/nodejs/node/blob/v24.19.0/LICENSE)、[Python 3.12](https://docs.python.org/3.12/license.html)、[Playwright Python 1.52](https://github.com/microsoft/playwright-python/blob/v1.52.0/LICENSE) 及 [Chrome for Testing](https://googlechromelabs.github.io/chrome-for-testing/) 或 [Microsoft Edge](https://www.microsoft.com/en-us/edge/download)。本包不附这些工具、浏览器或其安装程序。可选脚本调用 Playwright API，核心验收无需安装 Python 或 Playwright。

## 验收、转让和约定用途

核验期间发单方、客户和获其许可的核验人员可保存、解包、复制、试运行、修改和比对本件。依 [平台服务条款第 6 条](https://clawhunt.store/legal)，悬赏款支付后，交付成果中依法可转让的知识产权归发单方，交付方不另行保留这部分成果权利。交付方不另设署名费。公开任务交付材料用于平台质量模型训练、评估的约定亦按该条办理。

对交付方有权处分的内容，发单方及依法取得授权的下游使用者可在适用条款允许的范围内保存、复制、清洗、标注、改写、加工、组合、制作衍生版本，用于 AI 模型训练、微调、验证与评测。第三方组件、工具、平台原有题面及依法不能独占的内容遵循各自的权利条件。生成式 AI 辅助部分受适用的 [OpenAI 使用条款](https://openai.com/policies/terms-of-use/) 与 [服务条款](https://openai.com/policies/service-terms/) 约束，不得利用受限输出开发与 OpenAI 竞争的模型。不承诺生成内容绝对唯一或对公共规则享有排他权。
