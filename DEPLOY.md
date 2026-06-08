# 发布与维护说明

## 线上地址

当前站点发布地址：

```text
https://zzqq97468-web.github.io/cooper-nav/
```

仓库地址：

```text
https://github.com/zzqq97468-web/cooper-nav
```

## 以后如何继续添加网址

主要只改一个文件：

`sites.js`

### 新增站点

在对应分类的 `sites` 数组里增加一条：

```js
{
  name: "Example Site",
  url: "https://example.com",
  description: "一句话说明用途。",
  tags: ["标签1", "标签2", "标签3"]
}
```

### 新增到首页精选

把站点完整网址加入 `featured` 数组：

```js
featured: [
  "https://example.com"
]
```

### 新增整个分类

在 `categories` 数组中增加：

```js
{
  id: "new-category",
  eyebrow: "Example / Group",
  title: "新分类",
  description: "分类说明。",
  sites: []
}
```

## 本地预览

在项目目录运行：

```bash
cd /Users/cooper/Desktop/cooper-nav
python3 -m http.server 4173
```

浏览器打开：

```text
http://127.0.0.1:4173
```

## 发布更新

这个仓库已经配置好当前电脑的 SSH 推送。

以后更新步骤：

```bash
cd /Users/cooper/Desktop/cooper-nav
git add .
git commit -m "更新导航站"
git push
```

推送后，GitHub Pages 会自动重新发布，通常几十秒到几分钟生效。

## 说明

- 页面主体文件：`index.html`
- 样式文件：`styles.css`
- 交互逻辑：`app.js`
- 网址数据：`sites.js`
- 使用说明：`README.md`
