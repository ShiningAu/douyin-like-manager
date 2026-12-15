# Safari for macOS · 开发准备

状态为待转换、待签名、待实机测试。源代码与 Chrome / Edge 0.8.0 共用。此目录不含可直接安装的 Safari 应用。需要 macOS、完整版 Xcode 和 Node.js 24。参见 [Apple 官方打包说明](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari)。

## 生成工程

在解压后的项目根目录执行。第一行可在 Windows 上预检源文件和参数。第二行只在 Mac 上执行，替换示例标识为自己团队的反向域名。

```sh
node safari/package.mjs --check
BUNDLE_ID=com.example.DouyinLikeManager node safari/package.mjs
```

脚本优先使用 `xcrun safari-web-extension-packager`，旧版工具名为 `safari-web-extension-converter`。输出到 `build/safari-0.8.0/`。复制资源后列出 Xcode 工程和方案。不会覆盖非空目录，也不会上传或签名。

1. 查看转换器给出的兼容性警告。打开输出的 .xcodeproj，为宿主应用与扩展目标选择自己的 Team，检查各自唯一的 Bundle ID、版本、签名和图标。
2. 选择 My Mac，构建并运行宿主应用。在 Safari 设置的扩展页面启用扩展，只允许访问 www.douyin.com。
3. 以普通窗口登录自己的账号。验证弹出页、个人喜欢标签、单页路由切换、昵称和抖音号。先从 ⓘ 检测单条与连续勾选，确认最后已退出管理且无取消请求。
4. 核对 WebKit 下 PointerEvent、滚动容器、固定页头遮挡、Shadow DOM 面板、确认弹窗及成功提示。验证暂停、停止、切换账号和刷新后不会自动续跑。若不兼容，请在模拟页修正后再验证。
5. 仅在拥有账号并明确同意真实取消时测试 1 条，核实结果后再增加批量。记录 macOS、Safari、Xcode 的版本和测试结果。分发前审查商标权、隐私说明及 Apple 发布要求。

修改共享源码后需要重新复制或重新生成工程。勿提交签名证书、描述文件、开发者账号、DerivedData 或用户设置。

## English

Run the commands above at the repository root with Node.js 24. The preflight is portable. Actual project generation requires macOS and full Xcode. Set a unique bundle identifier, select your team for both targets, inspect conversion warnings and run the host app. Enable site access for www.douyin.com only. Verify selection, scrolling, stop behavior and account changes before any real unlikes. The generated project copies resources. Regenerate after changes and preserve any manual Xcode edits.
