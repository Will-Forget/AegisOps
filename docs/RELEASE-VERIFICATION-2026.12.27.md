# 2026.12.27 发行验证

- 安全修复仅涉及后端通道配置模块（`aegisops/channel/builtin/telegram/config.py`、`aegisops/channel/builtin/slack/config.py`）与新增回归测试 `tests/channel/test_target_normalization.py`；前端源码与 `webui/dist` 未变更，沿用 2026.12.22 构建产物。
- 使用离线校验脚本加载修复后的两个配置模块，按 `test_target_normalization.py` 断言逐项验证：`preserves_target_syntax` 8/8 通过，`prefix_scan_reuses_one_buffer` 2/2 通过。
- 大输入性能检查：各 20,000 段链式前缀输入下，Telegram 与 Slack 规范化耗时均约 0.005–0.006 秒，未出现二次复杂度退化。
- 修改的 Python 模块通过 `compileall` 语法编译检查。
- `release.json` 逐文件清单完成校验，Source / Linux 压缩包内容与清单一致，Windows 包为同一套文件加便携运行时 `_runtime`；压缩包 CRC 与 SHA-256 校验通过，并用 `package_update.extract_verified` 模拟在线更新解压验证。
- 未对 Telegram / Slack 真实外部服务进行在线联调（修复为纯本地字符串规范化逻辑）。
