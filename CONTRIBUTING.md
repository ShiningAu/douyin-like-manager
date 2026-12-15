# 贡献指南 / Contributing

请使用合成数据复现问题，附浏览器版本、扩展版本、预期结果和实际结果。不要提交真实账号、Cookie、作品编号、网络抓包、录屏或浏览器配置。涉及隐私或安全问题时，请先私下联系维护者。

Keep selectors in `extension/selectors.js`. Add a deterministic fixture for changes to selection, confirmation or result handling. Run the static check and affected fixtures. Update the case counts in the test runners when adding cases. Never use a real account in automated tests.

保留用户主动确认、个人喜欢页限制、数量上限、账号检查和停止机制。不接受绕过验证、规避平台限制或调用私有接口的改动。
