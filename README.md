F. 后期制作网站（手机/电脑兼容修正版）

部署：将本目录内 index.html、styles.css、script.js 和 assets 文件夹整体上传到同一网站根目录，保持目录结构不变。请使用 HTTPS 访问。

视频兼容处理：全部 9 个 MP4 保留原 H.264 视频流，统一将音频转为 AAC-LC，并重新封装为 fast-start MP4，改善 iOS Safari / Android 浏览器兼容性与在线播放加载。

播放方式：点击作品卡片打开播放器，再点击播放器原生播放按钮开始播放。移动端不使用脚本自动播放，避免 iOS Safari 丢失用户手势授权。

注意：服务器必须支持 MP4 的 HTTP Range 请求（Accept-Ranges: bytes），并正确返回 Content-Type: video/mp4。建议使用 HTTPS。
