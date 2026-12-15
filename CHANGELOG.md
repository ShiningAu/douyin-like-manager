# 更新记录 / Changelog

## 0.8.0

检查单项勾选实际命中区域，避开固定页头和助手自身。小批次接近上限时优先全选，保留数量和作品身份复核。

## 0.7.9 本地版

逐项勾选时将可见勾选框滚入视区，发送按下、松开及必要的点击事件，继续核实作品编号与官方计数。说明页加入单条勾选诊断。

## 0.7.8 本地版

收到成功提示但部分作品持续出现时，在满足列表稳定等条件后跳过该批，后续只选未提交的作品。待核实整批单独显示，保留指定数量上限。新增 4 项模拟测试。

Keep ambiguous batches out of subsequent selections and reserve their full size against the submission limit.

## 0.7.7 本地版

将确认后列表加载与作品核对分开计时，保留短暂成功提示，容忍列表节点临时卸载。持续重叠时显示仍在列表的条数，停止后不重发。新增五个慢加载和停止测试。

Separate list loading from post-submit verification and preserve transient success notices. Never repeat a pending confirmation.

## 0.7.6

默认每批上限 100，列表补载时重新核对全选范围。逐条选择时分别识别作品控件，避免沿用上一条的失效点击位置。

## 0.7.5 本地版
确认前复查按钮可交互状态。等待按钮、等待弹窗关闭和等待列表更新分别计时。点击后只等待反馈，不重复提交。收到取消成功时记录官方提示。放大右下角碎心并向左上移。

## 0.7.4 本地版
替换工具栏、管理页、弹出窗口和面板图标。使用按抖音标志重绘的音符和碎心。仅供本地使用，未获品牌授权，公开前需单独核实。运行逻辑与 0.7.3 相同。

## 0.7.3 本地版
移除后台刷新和跨页恢复。取消后等待官方列表更新，数量不足时在同页触底补载。结果不明确时保留待核实状态。

## 0.7.2 发布准备 / Release preparation
整理双语说明、隐私政策、MIT 许可、离线测试、商店候选包与审查报告。扩展代码与 0.7.2 保持一致。

Added bilingual documentation, privacy drafts, MIT licensing, fixture tooling, candidate packaging and an audit. Runtime files remain identical to 0.7.2.

### English release summary
- 0.7.2 — Default batch cap of 50, reload checks for stale rows and partial results, improved diagnostics.
- 0.7.1 — Account card, combined pause and resume, native select-all preference.
- 0.7.0 — Adaptive batch sizes, three progress metrics, removal of the trial button.
- 0.6.0 — One-time verification handoff on refresh.
- 0.5.x — Feedback detection, list ordering and continuous batch checks.
- 0.4.x — Lazy loading, toolbar shortcut and account state detection.
- 0.1.0–0.3.1 — Initial MV3 implementation, controls, icons and fixture tests.

## 0.7.2
依据两次实际提交调整默认批量到 50。退出管理后列表残留时主动刷新核对，识别仅前 50 条消失的情形。勾选及提交异常记录当前阶段，窗口无可用显示区域时暂停。
## 0.7.1
账号独立显示，暂停与继续合并。优先官方全选，取消预留三条的限制。增加勾选区域回退与计数诊断。
## 0.7.0
按当前可选数量动态分批，放宽刷新复核的触发条件，删除试运行入口，面板仅保留三项统计。
## 0.6.0
确认后部分旧作品残留时增加一次受控刷新及同账号核验。刷新后先复查上一批，未通过则停止。
## 0.5.1
修复尾部不断追加作品导致全选前的核对计时反复重置。限定本批作品范围，实际勾选超出范围时停止。新增尾部连续追加三批和首部持续换序测试。

## 0.5.0
扩展、更改后的面板及工具栏统一使用「抖音“喜欢”批量删除工具」。新增“取消成功”及短时文字更新监听，支持整批 ID 和后续 3 条顺序核验，逐批记录核验依据。新增连续批次、缺少提示、失败提示、作品重现、数量冲突和顺序变化等测试。
## 0.4.1
每轮先在普通列表预加载，再进入管理模式复查与补加载。自动补齐部分全选，捕获短时成功提示。增加普通模式加载、管理模式加载、部分选择、短时提示四项模拟测试。
## 0.4.0
新增工具栏快捷入口、登录与网络提示、加载倒计时和停滞暂停。管理入口等待首批稳定再有限重试。原生全选框无响应时双重核实零勾选，再改为逐条选择。区分已知推广、阻塞弹窗和官方确认。短暂重绘时保留任务并重新核对账号。
## 0.3.1
增加分段滚动与回滚触底，按加载进展重置超时，末页复核并显示可选数量。新增三项加载回归测试。
## 0.3.0
新增心形减号图标，提供 16、32、48、128 四档 PNG。面板标题同步显示。
## 0.2.1
日志改为独立视图，固定高度，控制按钮保留。
## 0.2.0
根据实际页面适配非标准确认弹窗，核对两个按钮和数量。增加账号检查、登录提示、使用说明、常显范围选项和试运行后退出管理。
## 0.1.0
初版 MV3 面板、DOM 识别、批次状态机和模拟测试。
