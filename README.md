# JR West Style LED PIDS — v1.0.0-rc1

非官方的 JR 西日本京都站风格列车信息显示屏，适用于 JCM。与 JR 西日本、Mojang 及相关模组作者无隶属或授权关系。

## 安装
1. 安装 Minecraft 1.20.1、Fabric、MTR 4.0.4 和 JCM 2.2.0 对应版本。
2. 将本 ZIP 放进 resourcepacks，启用本包并禁用旧 JRWest 版本。
3. 启用 MTR 的 Use Custom MTR Font（如该设置可用）。选择四行 PIDS 的 JR West Style LED PIDS v1.0.0-rc1 预设。
4. 资源发生变化后重载；仅调试脚本时使用 JCM 脚本快速重载（需开启调试模式）。

## 功能与配置
中日文和英文交替显示（6/4 秒），发车时刻 UTC+8，站台编号、晚点信息、预制种别纹理、字符级滚动、自定义消息与隐藏行设置。名称数据使用 `中文或日文|English` 格式。
配置在 assets/jrwest/scripts/kyoto_panel.js 顶部。LINE_CODE 可手动指定简短线路编号；LINE_JP、LINE_EN、DIRECTION_JP、DIRECTION_EN 可指定固定导向。自动顶部导向取首班列车，不自动合并多个终点。若英文缺失则动态文字回退至第一语言。非常长的字幕可能在滚动结束前切换语言。

## 兼容性与性能
开发及用户测试环境：Minecraft 1.20.1、Fabric、MTR 4.0.4、JCM 2.2.0、Modern UI 3.12.0.1。v0.8.0 基础版本已获用户正常运行反馈；本候选包尚需实际测试。未安装 Modern UI 的环境、其他游戏版本及其他模组组合尚未验证。195 MiB 左右为纹理 RGBA 理论容量，不代表实测堆内存或显存。

## 发布前事项
本包为内部发布候选版。需补入作者制作的 pack.png、核实基础字体精确版本及版权通知，并由权利人确定自制代码和纹理授权。见 THIRD_PARTY_LICENSES/NOTICE.md。未完成上述事项前不建议公开发布。宣传截图由发布者另行上传。
