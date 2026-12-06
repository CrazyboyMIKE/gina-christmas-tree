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
- 本地字体，不依赖外部 JavaScript 或字体 CDN。

## 文件

| 文件 | 用途 |
| --- | --- |
| `index.html` | 文案、信件、许愿与音乐控件 |
| `styles.css` | 配色、排版、响应式布局 |
| `tree.js` | 粒子树、灯带、雪花和星光动画 |
| `app.js` | 交互、音乐与对话框 |
| `assets/` | 本地字体、字体许可证和音乐资源 |

修改 `index.html` 中的信件即可更新祝福。音乐来源及实际接入方式以项目资产说明为准；第三方音乐不包含在网页代码的许可范围内。

## 静态托管

使用 GitHub Pages 从 `main` 分支的根目录部署。`.nojekyll` 保留原始静态文件。开启后，每次推送 `main` 会自动更新：

https://crazyboymike.github.io/gina-christmas-tree/

字体 Cormorant Garamond 使用 SIL Open Font License，见 `assets/OFL.txt`。
