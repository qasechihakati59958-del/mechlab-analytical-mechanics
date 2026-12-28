# PhysicsLab · 理论物理交互学习平台（v0.4.0）

高精度、极简学术出版物风格的大学理论物理交互式学习平台（原 MechLab 正式升级更名为 **PhysicsLab**）。全新上线 **3D 精装教材物理书架总入口**，统筹《理论力学》（完整版）、《量子力学》（先导预览）与《热力学与统计物理》（先导预览），0 外部 CDN 依赖，适配手机、平板与桌面端离线流畅使用。

- **在线交互体验（最新版 PhysicsLab v0.4.0 · GitHub Pages）**：https://qasechihakati59958-del.github.io/mechlab-analytical-mechanics/
- **单文件离线版直链（v0.4.0，零 CDN）**：https://qasechihakati59958-del.github.io/mechlab-analytical-mechanics/physicslab-offline.html
- **历史归档版本**：
  - **v0.3.1（理论力学清爽引导版）**：[Release v0.3.1](https://github.com/qasechihakati59958-del/mechlab-analytical-mechanics/releases/tag/v0.3.1)
  - **v0.2.0（7 天期末闯关版）**：[Release v0.2.0](https://github.com/qasechihakati59958-del/mechlab-analytical-mechanics/releases/tag/v0.2.0) · [v0.2.0 离线单文件](https://qasechihakati59958-del.github.io/mechlab-analytical-mechanics/v0.2.0/mechlab-offline.html)
  - **v0.1.0（纯费曼教学版）**：[Release v0.1.0](https://github.com/qasechihakati59958-del/mechlab-analytical-mechanics/releases/tag/v0.1.0) · [v0.1.0 离线单文件](https://qasechihakati59958-del.github.io/mechlab-analytical-mechanics/v0.1.0/mechlab-offline.html)

## v0.4.0 核心升级：PhysicsLab 3D 物理书架 + 多学科扩展架构

- **3D 精装学术书架总入口**：
  - 第一排核心理论物理课：**《理论力学》**（已完整上线）、**《量子力学》**（先导预览）、**《热力学与统计物理》**（先导预览）；第二排理论力学备考专题分册（期末原题集、交互实验图集、抽考模拟卷、分析力学符号册）一键直达。
  - 完整支持 **「速览 / 讲义 / 题集」入口模式切换**、**跨课程与 28 道原题实时搜索**、**学科筛选**、**「书架 / 目录 / 星图」三视图切换**以及**「悬停动画」开关**。
- **《量子力学》&《热力学与统计物理》先导预览页与实时交互实验室**：
  - 《量子力学》内置 6 章本科核心规划大纲 + **一维无限深势阱定态与叠加态波包演化实验室**。
  - 《热力学与统计物理》内置 6 章本科核心规划大纲 + **麦克斯韦-玻尔兹曼速率分布与气体热运动微粒箱实验室**。
- **理论物理知识星图**：直观呈现《理论力学》如何通过正则量子化与相空间刘维尔定理自然衔接《量子力学》与《热力学与统计物理》。
- **完整保留《理论力学》全部学习闭环**：28 道期末原题精刷（逐步防剧透推导 + 拆步自测 + 自动打卡）、12 套高精数值交互实验室、10 题分层抽考模拟、7 天艾宾浩斯记忆保鲜与跨设备离线存档同步（兼容 `ML2:` / `PL2:`）。

## v0.2.0 基础能力保留：7 天本科期末稳过闯关系统

- **干净阅读页 + 独立「🎯 闯关中心」**：章节正文专注费曼开场谜题、公式解剖、先下注再看实验（30 步押注）与逐步提示例题。
- **14 套分步交互手算微练兵（42 个触控微步）+ 艾宾浩斯保鲜引擎 + 错题本清零 + 离线存档码同步（`ML2:...`）**。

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
