# PhysicsLab · 理论物理交互学习平台（v0.5.0）

高精度、克制学术画廊风格的大学理论物理交互式学习平台。内置 **3D 精装教材物理书架总入口**，统筹《理论力学》（完整版）、《量子力学》（先导预览）与《热力学与统计物理》（先导预览），0 外部 CDN 依赖，适配手机、平板与桌面端离线流畅使用。

- **在线交互体验（最新版 PhysicsLab v0.5.0 · GitHub Pages）**：https://qasechihakati59958-del.github.io/mechlab-analytical-mechanics/
- **单文件离线版直链（v0.5.0，零 CDN）**：https://qasechihakati59958-del.github.io/mechlab-analytical-mechanics/physicslab-offline.html
- **历史归档版本**：
  - **v0.4.0（PhysicsLab 多学科书架版）**：[Release v0.4.0](https://github.com/qasechihakati59958-del/mechlab-analytical-mechanics/releases/tag/v0.4.0)
  - **v0.3.1（理论力学清爽引导版）**：[Release v0.3.1](https://github.com/qasechihakati59958-del/mechlab-analytical-mechanics/releases/tag/v0.3.1)
  - **v0.2.0（7 天期末闯关版）**：[Release v0.2.0](https://github.com/qasechihakati59958-del/mechlab-analytical-mechanics/releases/tag/v0.2.0) · [v0.2.0 离线单文件](https://qasechihakati59958-del.github.io/mechlab-analytical-mechanics/v0.2.0/mechlab-offline.html)
  - **v0.1.0（纯费曼教学版）**：[Release v0.1.0](https://github.com/qasechihakati59958-del/mechlab-analytical-mechanics/releases/tag/v0.1.0) · [v0.1.0 离线单文件](https://qasechihakati59958-del.github.io/mechlab-analytical-mechanics/v0.1.0/mechlab-offline.html)

## v0.5.0 核心升级：物理引擎全量纠偏 · 费曼讲义精校 · 学术画廊美学减负

- **全量数值引擎与 2D/3D 动画纠偏**：
  - 全部 12 套实验室（含期末原题专属实验室）及《量子力学》《热力学与统计物理》先导实验逐一复核：修复旋转圆环 $h$ 与 $E$ 数值演化、球面脱离临界事件定位、双铰接细杆 4×4 质量矩阵冲击跃变（补齐精确解析解与数值验证）、简正模特征值与本征矢量、四阶辛积分相流、泊松括号梯度平行四边形、哈密顿原理欧拉-拉格朗日残差 $M(t)$ 与量子路径相位叠加；Canvas/SVG 数学符号恢复衬线斜体与清晰层级。
- **讲义、公式与 28 道期末原题逻辑精校**：
  - 严格区分完整/非完整约束自由度与 Frobenius 双形式条件、定常约束与不含时坐标变换、有势系与保守系、静磁场广义能量 $h = H = T + e\varphi$；作业 1 刚体题与第五章分析力学题独立标注与诊断，新增 §5.1 专项模拟题并全局均衡所有题库选项分布。
  - 加固离线存档同步（白名单校验 + 原型污染防护 + 全角冒号/零宽字符容错），重构艾宾浩斯保鲜引擎 5 种显式状态反馈。
- **克制、优雅、实用的学术画廊体验**：
  - 书架页合并为单行清爽工具条 + 轻量《理论力学》快捷书签栏，知识库引入 Distill.pub 双栏节奏（740px 正文栏宽 + 920px 交互画幅）、实时滚动目录追踪与 2px 细阅读进度条；保留幼圆温润中文排版并恢复真正等宽数字字体。
  - 公式解剖支持点选聚焦单个符号项；原题卡、微练兵、概念自测与 10 题模拟考支持 `1–4` / `Enter` 快捷键与一键回跳本节讲义；符号速查表新增移动端卡片布局。

## v0.2.0 基础能力保留：7 天本科期末稳过闯关系统

- **干净阅读页 + 独立「🎯 闯关中心」**：章节正文专注费曼开场谜题、公式解剖、先下注再看实验（30 步押注）与逐步提示例题。
- **14 套分步交互手算微练兵（42 个触控微步）+ 艾宾浩斯保鲜引擎 + 错题本清零 + 离线存档码同步（`PL2:...`，兼容旧版 `ML2:...`）**。

## 核心内容覆盖（§5.1–§5.7）

| 章节 | 交互模型 | 核心数值求解与物理难点 |
| :--- | :--- | :--- |
| **§5.1 约束与广义坐标** | 交互 5.1 四类约束几何对比 | 定常/非定常移动导轨、光滑球面单面脱离临界角 $\theta_c = \arccos(2/3)$（RK4 事件定位）、3D 纯滚动薄圆盘不完整约束、双摆自由度降维 |
| **§5.2 虚功原理** | 交互 5.2.1 & 5.2.2 | 冻结时间（$\delta t=0$）区分实位移 $d\mathbf{r}$ 与虚位移 $\delta\mathbf{r}$、实功 $\mathbf{N}\cdot d\mathbf{r}\neq 0$ vs 虚功 $\mathbf{N}\cdot\delta\mathbf{r}\equiv 0$、铰接菱形/双斜面虚功抵消与未定乘数 $\lambda$ |
| **§5.3 拉格朗日方程** | 交互 5.3.1 & 5.3.2 | 可动斜面循环动量守恒、3D 匀速旋转圆环有效势能叉式分岔与 $h \neq E$ 实时对照、3D 球面摆等效势阱、双摆双生混沌、双铰接细杆冲击跃变 |
| **§5.4 小振动** | 交互 5.4.1 & 5.4.2 | 3D 线框势能曲面与截痕（椭圆盆/山峰/马鞍面）、弹簧耦合双摆 / $\text{CO}_2$ 线性三原子分子 / 三弹簧双质点简正坐标与本征频谱联动 |
| **§5.5 哈密顿正则方程** | 交互 5.5.1 & 5.5.2 | 勒让德变换切线斜率 $p$ 与纵轴负截距 $-H(p)$ 几何对偶；四阶 Yoshida 辛积分驱动单摆/简谐振子/Duffing 相空间流场（支持点击投放相点） |
| **§5.6 泊松括号与泊松定理** | 交互 5.6 | 2D 相空间梯度张成的有向平行四边形面积 $\{f,H\}$；3D 中心力场验证 $\{L_x,L_y\}=L_z$ 与轨道平面锁定 |
| **§5.7 哈密顿原理** | 交互 5.7 | 拖拽时空路径挑战大自然、费曼局部小凸起（Blip）与量子路径积分相位箭头 $e^{iS/\hbar}$ 实时对照 |

## 手机端、平板端与国内网络环境运行指南

本项目已实现 **0 外部 CDN 依赖**（React、Three.js、KaTeX 公式引擎与全部数学字体、图标均本地打包，运行时不请求 Google Fonts、jsDelivr、unpkg 等任何海外资源），并针对手机端（375px–430px）和平板端（768px–1024px）做了全套触控与响应式适配（底部主导航栏、侧滑章节目录抽屉、3D 防误触滚屏锁、大尺寸滑块、PWA 离线缓存）。

由于 `github.io` 在部分国内移动网络下可能访问较慢或不稳定，提供以下 **4 种在国内网络下 100% 稳定运行的方案**：

### 方案一：离线单文件版（手机 / 平板 / 电脑完全免联网，最推荐）
- 在线直链下载单文件版：`https://qasechihakati59958-del.github.io/mechlab-analytical-mechanics/physicslab-offline.html`（同时保留旧版兼容别名 `mechlab-offline.html`）
- 或本地一键构建：`npm run build:offline`（输出 `dist-offline/physicslab-offline.html`，仅 1 个 HTML 文件，内含全部代码、样式、KaTeX 字体与 3D 引擎）。
- 把 `physicslab-offline.html` 发到手机/平板（微信文件传输助手、AirDrop、网盘或数据线）后，用 **Safari / Chrome / Edge / 夸克 / Via** 直接打开即可离线使用全部动画、3D 视口与公式。

### 方案二：一键部署到国内免费静态托管（手机/平板随时直连，极速访问）
直接将本仓库导入以下支持国内高速节点的静态托管平台，构建命令 `npm run build`，输出目录 `dist`：
- **腾讯云 EdgeOne Pages** / **阿里云 ESA Pages** / **腾讯云 COS 静态网站** / **Gitee Pages**（仓库已配置相对路径 `base: './'`，开箱即用）。
- 访问一次后，页面会自动注册 **PWA 离线缓存（Service Worker）**，手机/平板浏览器选择 **「添加到主屏幕」** 即可像原生 App 一样秒开、断网继续刷题看图。

### 方案三：局域网 Wi-Fi 共享（电脑启动，同 Wi-Fi 下手机/平板直接访问）
```bash
npm install
npm run build
npm run serve:lan
```
终端会自动打印本机局域网地址（如 `http://192.168.x.x:8080`），手机和平板连同一个 Wi-Fi，在浏览器输入该地址即可流畅交互。

### 方案四：本地开发模式
```bash
npm install
npm run dev        # 本机开发预览
npm run dev:lan    # 局域网热更新调试（手机/平板同步看效果）
```
