# Merry Christmas, Gina ✦

送给 Gina 的一棵星光圣诞树。深夜森林、香槟金、飘雪，还有一封认真准备的信。

## 本地预览

不需要安装依赖或构建。运行：

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

然后访问 http://127.0.0.1:4173/ 。

## 页面内容

- Canvas 绘制的立体粒子树、旋转灯带、星光和飘雪。
- 点亮树灯、打开祝福信、轻触星星许愿。
- 桌面和手机布局；键盘操作、原生对话框焦点管理、减少动态效果偏好。
- 背景音乐：Los Retros — Amtrak。默认尝试有声自动播放；浏览器阻止时，在首次点击或键盘操作后尝试播放。用户主动暂停后不会被其他点击重新开启。
- 动画与交互使用原生 JavaScript，本地加载字体。音乐使用 YouTube 官方嵌入播放器。

## 音乐

使用 [Los Retros 官方音轨《Amtrak》](https://www.youtube.com/watch?v=N-6ZE_1avDo) 的完整录音，通过 YouTube IFrame Player API 播放、循环与控制音量。播放器保留在页面下方，需要访客的网络能够访问 YouTube。

默认请求有声自动播放。浏览器可能阻止无交互的有声播放，此时首次轻触页面或键盘操作会再次尝试；部分浏览器仍需点击播放器。主动暂停后不会被其他页面操作重新打开。

QQ 音乐下载的 `.mflac` 是加密格式，不能直接供浏览器播放，未上传到此仓库。仓库不包含歌曲音频文件。

## 文件

| 文件 | 用途 |
| --- | --- |
| `index.html` | 文案、信件、许愿与音乐控件 |
| `styles.css` | 配色、排版、响应式布局 |
| `tree.js` | 粒子树、灯带、雪花和星光动画 |
| `app.js` | 交互、音乐与对话框 |
| `soundtrack.js` | 官方音轨、自动播放尝试与播放状态 |
| `assets/` | 本地字体、字体许可证和星星图标 |

修改 `index.html` 中的信件即可更新祝福。第三方音乐不包含在网页代码的许可范围内。

## 信件图片

- `assets/gina-wellesley.jpg`：用户提供的合照，保留原始 720 × 1280 分辨率和完整构图。
- `assets/ice-blue-roses.jpg`：碎冰蓝玫瑰花束，750 × 903 像素，来源为[花礼网](https://www.hua.com/huayu/25032.html)，[原图](https://img01.hua.com/uploadpic/images/by_20230801163828812.jpg)。图片权益属于原作者，不属于网页代码的许可范围。
- 两张图片均可从信中点击查看原图。

## 静态托管

使用 GitHub Pages 从 `main` 分支的根目录部署。`.nojekyll` 保留原始静态文件。开启后，每次推送 `main` 会自动更新：

https://crazyboymike.github.io/gina-christmas-tree/

字体 Cormorant Garamond 使用 SIL Open Font License，见 `assets/OFL.txt`。
