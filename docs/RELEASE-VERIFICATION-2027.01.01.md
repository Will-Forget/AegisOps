# 2027.01.01 发行验证

- 主站前端在发布源码目录执行 `npm run build`（`tsc && vite build`）通过，`webui/dist` 按包含首页、会话与初始化管理员页改动的新版源码重新生成。
- 受影响的前端单元测试（首页、首页动效、趋势与会话）中 3 个测试文件通过；`Home/index.test.tsx` 的 5 项失败在 2026.12.27 基线上同样存在，未引入新回归。首页动效测试已同步更新为新的「Workspace」标题断言。
- 态势感知正式页面（`tdp_ai/ai`）与演示页面（`tdp_ai/ai-demo`）源码、预构建 `dist/page.js` 及 `meta.json` 已同步到 `contracts/webui` 与 `aegis-scenes-runtime` 两套默认插件目录，两套目录字节一致；预构建页面哈希与构建记录一致。
- 变动的 Python 模块（`aegisops/server/app.py`、`review_syslog.py`、`scene_assist.py`、TDP API `aggregation.py`/`service.py`、固定研判工作流 `runner.py` 与新增测试）通过 `compileall` 语法检查。
- `release.json` 逐文件清单完成校验；Source / Linux 压缩包内容与清单一致，Windows 包为同一套文件加便携运行时 `_runtime`；压缩包 CRC、SHA-256 清单及 `package_update.extract_verified` 模拟在线更新解压校验通过。
- 未在发布验证中执行全量浏览器端到端回归与真实态势感知设备在线联调；新增 Syslog 收件箱默认关闭，需要管理员显式启用并配置监听地址与来源白名单。
