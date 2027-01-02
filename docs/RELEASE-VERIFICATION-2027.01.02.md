# 2027.01.02 发行验证

- 主站前端在发布源码目录执行 `npm run build`（`tsc && vite build`）通过，`webui/dist` 按本版源码重新生成（3463 个模块）。
- 受影响的前端单元测试共 17 个测试文件：13 个文件、123 项通过；10 项失败均为改动前基线已存在（`Home/index.test.tsx` 5 项与 2027.01.01 发行基线一致；`AgentSheet.test.tsx` 2 项、`SkillSheet.test.tsx` 1 项、`ConnectionSettingsSheet.test.tsx` 2 项在提交 `7f717e6` 基线同样失败），未引入新回归。
- 漏洞运营后端测试 `defaults/plugins/aegis-scenes-runtime/aegis_scenes/vulnops/tests/test_system.py` 共 21 项全部通过，包含新增的业务卡片、多地址端点与管理员删除记录用例；变更的 Python 模块通过 `compileall` 语法检查。
- 态势感知正式页面（`tdp_ai/ai`）与应急响应页面（`incident`）的预构建 `dist/page.js` 与 `meta.json` 已同步到 `contracts/webui` 与 `aegis-scenes-runtime` 两套默认插件目录，预构建页面 SHA-256 前 16 位与构建记录一致。
- `release.json` 逐文件清单完成校验；Source / Linux 压缩包内容与清单一致，Windows 包为同一套文件加便携运行时 `_runtime`；压缩包 CRC、SHA-256 清单及 `package_update.extract_verified` 模拟在线更新解压校验通过。
- 未在发布验证中执行全量浏览器端到端回归与真实威胁情报来源在线联调；资产产品与版本为人工登记信息，情报匹配结果仅作为核查线索。
