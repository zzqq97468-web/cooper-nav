# Cooper AI Navigator

一个可直接部署到 GitHub Pages 的静态导航站。

## 文件结构

- `index.html`：页面结构
- `styles.css`：页面样式
- `app.js`：搜索、筛选和渲染逻辑
- `sites.js`：所有网址数据
- `.nojekyll`：保证 GitHub Pages 以静态站方式发布

## 本地预览

如果要本地预览，进入项目目录后启动一个静态服务：

```bash
python3 -m http.server 4173
```

然后打开：

```text
http://127.0.0.1:4173
```

## 后续如何新增网址

只需要编辑 `sites.js`。

### 1. 新增一个站点

在对应分类的 `sites` 数组中加入一项：

```js
{
  name: "Example Site",
  url: "https://example.com",
  description: "一句话说明这个网站的用途。",
  tags: ["标签1", "标签2", "标签3"]
}
```

### 2. 新增一个分类

在 `categories` 数组中加入：

```js
{
  id: "example-category",
  eyebrow: "Example / Group",
  title: "示例分类",
  description: "这个分类的说明。",
  sites: []
}
```

### 3. 加入“精选推荐”

如果你想把某个网址加入首页精选区，把它的完整链接加入 `featured` 数组即可。

## 发布方式

推荐使用 GitHub Pages：

1. 创建 GitHub 仓库
2. 上传这些文件到仓库根目录
3. 在仓库 `Settings > Pages` 中开启发布
4. 选择从默认分支发布

## 维护建议

- 所有链接统一在 `sites.js` 里改
- 每次新增站点后，重新提交到 GitHub 即可自动更新线上页面
- 如果你以后想加深色模式、访问统计、自定义标签，可以继续在当前结构上扩展
