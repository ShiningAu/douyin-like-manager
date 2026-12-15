# Douyin Like Manager

[简体中文](README.md) · [Privacy](PRIVACY.en.md) · [Safari on macOS](safari/README.md)

An independent Manifest V3 extension for removing likes from your own Douyin profile. It scrolls the Likes tab and operates the website's batch controls. The panel uses Simplified Chinese. Videos and photo posts remain on the platform.

**Confirming a run authorizes automatic confirmation of subsequent batches. Bulk unlikes can be difficult to undo.** Check your nickname, account ID and scope first. This project is unaffiliated with Douyin or ByteDance.

## Install and run

1. Unpack the source. Enable developer mode in `edge://extensions/` or `chrome://extensions/` and load the `extension/` directory. For browser ZIPs, select the extracted directory containing the manifest.
2. Sign in manually at [My Likes](https://www.douyin.com/user/self?showTab=like). Refresh the page once after installation or update. Use a single tab.
3. Open ⓘ for a selection-only check. Start with a small fixed count before considering all likes. The batch cap is 100. Smaller batches can run once 80% of the cap is available.
4. Pause to keep state or stop to prevent further submissions. Sent requests cannot be recalled. Reloading ends the job and clears its exclusion list.

Only verified batches contribute to the success total. Unresolved batches reserve their full size against the target. Review the actual list before restarting. An empty candidate set does not prove that all likes were removed. Handle login, challenges and platform limits manually.

## Development

No runtime dependencies or remote service. Use Node.js 24 for `node scripts/check.mjs`. Run `node tests/run.mjs --quick` or `node tests/all.mjs` with Edge on Windows or a Chromium executable specified by `BROWSER_EXE`. The test server listens on loopback. Build ZIPs with `pwsh -File scripts/package.ps1`.

See [release notes](docs/RELEASE.md) and [contribution guidelines](CONTRIBUTING.md). Edge fixtures do not establish live Chrome or Safari compatibility. Safari requires a Mac and Xcode.

[MIT](LICENSE) for original code. Third-party names, logos and trademarks belong to their owners. No trademark rights are granted.
