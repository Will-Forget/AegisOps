# 2026.12.22 发行验证

- TypeScript 检查与 Vite 生产构建通过（3460 个模块），`webui/dist` 已按新版源码重新生成。
- 受影响模块共 13 个前端测试文件、128 项测试：110 项通过，18 项失败；在 2026.11.30 基线上重跑同一组测试，失败用例与数量完全一致（AccountMenu、AgentSheet、智能体卡片样式、技能分组与技能表单标题），本次未引入新的失败。
- 发布源码 `aegisops` 与新增/修改插件的 Python 模块通过 `compileall` 语法编译。
- 资产测绘预构建页面与 API 文件同步到 `contracts/webui` 与 `aegis-scenes-runtime` 两套默认目录，`dist/page.js` 的 SHA-256 前 16 位与 `dist/meta.json` 一致；其余预构建页面哈希校验通过。
- `release.json` 逐文件清单完成校验，Source / Linux 压缩包内容与清单一致，Windows 包为同一套文件加便携运行时 `_runtime`。
- 未在本机重新执行第三方测绘引擎的真实外部查询（依赖账号密钥、积分与网络地区），相关请求链路的修复已在开发环境实测；未进行 Windows 冷缓存联网安装测试。
