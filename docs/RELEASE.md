# 0.8.0 · GitHub source release

本版保留原始 0.8.0 运行文件。逐项勾选前核对命中区域，避开固定页头及助手遮挡。低于 100 条的批次接近上限时可提前处理。仍有部分旧作品时，符合条件会跳过整批并保留待核实数量。

此前在 Windows Edge 中分组执行 79 项本地模拟检查，包含补测。浏览器页面、登录状态和平台策略会变化。尚未完成真实账号全流程验收、Chrome 单独验收或 macOS 签名验证。未提交扩展商店。

The browser ZIPs contain the same nine runtime files and the MIT license. Extract before loading. The Safari development archive contains source and packaging instructions only. No signed Apple executable is included.

Before submitting to stores, review platform terms and replace or obtain authorization for any third-party branding. Keep mock test profiles, diagnostics and signing material out of releases.
Run `pwsh -File scripts/release.ps1` from a clean Git checkout at the version tag to generate all four archives and SHA256SUMS.txt.
