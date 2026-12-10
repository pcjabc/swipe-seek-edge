# 进度条直接划

Android Edge 扩展：在视频**画面中间**横向滑动即可拖动进度，边拖边预览，不用点细小进度条。

## 安装（Android）

需要 **Microsoft Edge Canary**（Google Play 安装）。

1. **下载扩展文件**：在手机上打开 [下载 swipe-seek.crx](https://github.com/pcjabc/swipe-seek-edge/raw/refs/heads/main/release/swipe-seek.crx)。

2. **开启扩展实验功能**（部分版本需要）：地址栏输入 `edge://flags` → 搜索 `Android Extension` → 设为 **Enabled** → 重启 Edge Canary。

3. **打开开发者选项**：**设置 → 关于 Microsoft Edge → 连续点击版本号 5～7 次** → 返回设置，底部出现 **开发者选项**。

4. **安装扩展**：进入 **设置 → 开发者选项 → Extension install by crx**，选择下载的 CRX；然后在 **扩展** 菜单确认「进度条直接划」已启用。

5. **测试滑动**：打开黄果视频或 Jable.tv 的播放页并开始播放，在画面中上部左右滑动；底部约 15% 区域保留给播放器按钮，不触发拖动。

如果已经装过旧版，请先记录灵敏度等设置，再卸载旧版并安装新下载的 CRX。若签名与旧包不同，浏览器会将新包视为另一个扩展，设置不会自动迁移。

## 使用

| 操作 | 效果 |
|------|------|
| 视频中间 **右滑 / 左滑** | 快进 / 快退 |
| **连点视频三次** | 打开灵敏度面板（手机上调设置） |
| 底部约 15% 区域 | 留给原生播放/全屏按钮 |

默认灵敏度较慢（约 12%）。太快时连点三次 → 选 **慢 / 适中**。

## 适用与限制

- ✅ 使用标准 HTML5 `<video>` 的网页  
- ✅ Jable.tv（兼容 Plyr 播放器覆盖层）
- 黄果视频（huangguo.video）：兼容 HTML5 视频画面的触摸覆盖层；仍需在 Android Edge 实站确认。
- ❌ YouTube / B 站等自定义播放器（后续版本适配）  
- ❌ 直播、DRM 视频可能无法拖动  

## 许可

MIT
