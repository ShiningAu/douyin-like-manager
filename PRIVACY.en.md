# Privacy · 0.8.0

The content script matches `https://www.douyin.com/*` to support in-site navigation. Batch operations are restricted to the signed-in user's Likes page. The script reads the displayed nickname, account ID, post identifiers, selection states and notices to verify scope and results and avoid repeat submissions in a run.

Job data and panel logs stay in page memory until the page closes or reloads. The extension does not read cookies, passwords or tokens, persist data in browser storage, use analytics or send data to external services.

Douyin handles navigation and button actions through its own signed-in website and policies. Development fixtures use local data and write local test logs. When filing issues, share only redacted reproduction steps and version details.
