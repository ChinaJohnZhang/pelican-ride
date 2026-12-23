# 鹈鹕飞车 · Pelican Ride

骑上单车，叼住小鱼，赶在下一班邮船前抵达港口。沿途可以和企鹅赛跑、踩着鲸背起跳，或者把单车换成一列小火车。

**[下载离线游戏 pelican-ride.html](https://github.com/ChinaJohnZhang/pelican-ride/releases/latest/download/pelican-ride.html)** · [所有版本](https://github.com/ChinaJohnZhang/pelican-ride/releases)

用桌面浏览器打开下载的 HTML，点「开始骑行」。一个文件就能玩，断网也可以。推荐使用新版 Chrome 或 Edge。

![晴空港的鹈鹕邮差与海风号](docs/home.jpg)

## 第一站

| 想做什么 | 鼠标或触屏 | 键盘 |
| --- | --- | --- |
| 跳过螃蟹 | 轻点画面 | 空格、↑ 或 W |
| 跳上高架桥 | 空中再点一次 | 空中再按一次 |
| 滑过断桥 | 按住，松开下落 | 按住跳跃键 |
| 满能量冲刺 | 点亮起的冲刺键 | X 或 Shift |
| 暂停或继续 | 点暂停或继续按钮 | P 或 Esc |

第一座桥有两条路。单跳走下层，跟企鹅比速度。二段跳上高架，张开大嘴接鱼。看见桥顶的包裹，再跳一下就能叼走。

![栈桥上的小鱼和螃蟹](docs/ride.jpg)

## 换辆车试试

- **车库**里有 17 辆单车。没解锁也能试骑，拿满三星可以装上这辆车的专属部件。
- **主线**共有 13 条航线、59 档里程奖励。到站可以接着骑，失败也保留已经骑过的里程和委托进度。
- **今日同车赛**每天北京时间零点更换路线和装备。结算页点「同车对决」，把设备交给朋友，或自己再跑一次，挑战刚才那一站的分数。
- **潮汐杯**在「车库 → 航线」中。下坡按住，骑到黄线时松手。每条航线有铜、银、金三座奖杯。
- **集章册**记录 8 项骑行成就。首次主线或试骑结算后，星星邮差会跟着你。集齐任意 4 枚印章，可以换上星环飞碟，保存的战报也会添上金翼。

## 保存进度

进度保存在当前浏览器中。回到同一位置打开游戏，可以从上次到站的地方继续。暂停时会记录已骑里程，关闭页面后，进行中的一站需要重骑。

换电脑、换浏览器、改名或移动游戏文件前，在首页点左上角的分数，选择「导出存档」。打开新文件后，在同一位置选择「导入存档」，核对里程再确认。隐私窗口或禁用本地存储时，请在退出前导出存档。

## 从源码构建

安装 Node.js 20 或更新版本，在项目根目录运行以下命令。

```sh
npm ci
npm run build
```

双击生成的 `dist/pelican-ride.html`。模型和音乐由代码生成，字体、背景和程序都打包在这个文件中。游戏优先使用 WebGL 2，无法使用时自动切换为 Canvas 2D。

| 命令 | 用途 |
| --- | --- |
| `npm test` | 验证关卡、操控、装备、回放、奖励和存档 |
| `npm run test:browser` | 用本机 Chrome 断网打开构建产物，测试完整操作并将截图写入 `test-results/` |
| `node scripts/check-browser.mjs --canvas` | 构建后关闭 WebGL 测试兼容模式 |

想改赛道和节奏，可以从 [course.js](src/course.js) 和 [tempo.js](src/tempo.js) 入手。车辆模型在 [vehicles](src/vehicles/)，里程奖励在 [collection.js](src/collection.js)，存档在 [career.js](src/career.js) 和 [backup.js](src/backup.js)。

中文字体已随项目提供。修改界面文字后，如果需要更新字形，可在安装了 fontTools 的 Python 3 环境运行 `python3 scripts/font.py`，然后重新构建。

## 许可与素材

项目代码和本项目制作的美术、音效采用 [MIT 许可](LICENSE)。场景插画使用生成式图像工具制作，鹈鹕、车辆、栈桥和动态海面由程序实时绘制。

- [Three.js](licenses/three.txt) 使用 MIT 许可。
- [Baloo 2](licenses/baloo-2.txt) 和 [Noto Sans SC](licenses/noto-sans-sc.txt) 使用 SIL Open Font License 1.1。中文字体按游戏用字裁剪。
