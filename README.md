<div align="center">

<img src="webui/public/favicon.svg" width="76" alt="AegisOps" />

# 御枢 · AegisOps

### 让情报关联资产，让告警进入处置，让结论回到证据。

一套连接模型、智能体、工作流与五个安全运营场景的开源工作台。

**AegisOps 是基于 [Flocks（AgentFlocks/flocks）](https://github.com/AgentFlocks/flocks) 的独立二次开发项目，不是 Flocks 官方发行版。** 感谢 Flocks 项目及其贡献者；本仓库保留上游 [Apache License 2.0](LICENSE.txt)。

[![Release](https://img.shields.io/github/v/release/knot07/AegisOps?color=729b4f)](https://github.com/knot07/AegisOps/releases/latest)
[![License](https://img.shields.io/badge/License-Apache--2.0-blue)](LICENSE.txt)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB)](pyproject.toml)

[下载部署](https://github.com/knot07/AegisOps/releases/latest) · [部署与操作](DEPLOY.md) · [Windows 安装](WINDOWS.md)

</div>

## 产品演示

https://github.com/user-attachments/assets/735d392c-8fd4-4e4a-a23e-a451573907ca

![AegisOps 工作台首页](docs/images/2027.01.02/dashboard.png)

## 五个工作空间，贯通日常运营

### 态势感知 AI 研判

![态势感知 AI 研判演示环境](docs/images/2027.01.02/tdp-demo.png)

### 漏洞运营

![漏洞运营台账与整改期限](docs/images/2027.01.02/vuln-ledger.png)

![资产目录与业务卡片](docs/images/2027.01.02/assets.png)

### 资产测绘

![资产测绘工作台的多引擎聚合结果](docs/images/2027.01.02/asset-map.png)

### 应急响应

![应急响应事件台账](docs/images/2027.01.02/incident-register.png)

![应急响应事件详情与阶段进度](docs/images/2027.01.02/incident-detail.png)

### 威胁情报

![威胁情报订阅来源与条目统计](docs/images/2027.01.02/threat-intel.png)

![威胁情报页面的产品与版本登记](docs/images/2027.01.02/asset-products.png)

## 下载哪个版本

Release 保持三个主包，另外提供 SHA-256 校验清单：

| 下载 | 适用环境 | 使用方式 |
| --- | --- | --- |
| [Windows x64](https://github.com/knot07/AegisOps/releases/download/v2027.01.02/AegisOps-2027.01.02-Windows-x64.zip) | Windows 10/11 x64 | 解压到可写目录，双击 `start.cmd`；首次需联网下载主要依赖，完成后复用本地环境 |
| [Linux](https://github.com/knot07/AegisOps/releases/download/v2027.01.02/AegisOps-2027.01.02-Linux.zip) | Linux / WSL2 / Docker | `bash install.sh`，或按部署手册启动 Docker Compose |
| [源码](https://github.com/knot07/AegisOps/releases/download/v2027.01.02/AegisOps-2027.01.02-Source.zip) | 二次开发与自定义构建 | 包含源码、已构建前端、插件与部署脚本 |

Linux 与源码包使用同一套核心文件。主包均不包含 REA、Ghidra 或 JDK 离线环境。Windows 保留基础 Python、Git 和微软运行库安装器，其余主要依赖首次自动安装到项目私有目录，不改动系统 Python。

**首次部署自行设置管理员账号和密码，没有默认口令。** 发行包不带聊天记录、业务数据库、API 密钥或设备登录凭据。模型、设备和主机连接由部署者自行配置。已有用户更新前备份 `runtime` 数据目录；在线更新保留原有数据及配置。

## 请我喝咖啡

制作不易，如果该系统有在日常安全运营中帮到你，可以请我喝杯咖啡。十分感谢，哈哈。

<img src="docs/images/wechat-pay.png" width="280" alt="请我喝咖啡 · 微信收款码" />

[部署与操作手册](DEPLOY.md) · [Windows 指南](WINDOWS.md) · [在线更新](docs/ONLINE-UPDATE.md) · [发行验证](docs/RELEASE-VERIFICATION.md)
