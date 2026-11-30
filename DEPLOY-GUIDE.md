# 兴睿英语 · 独立网站部署教程

这套网站完全属于你自己：文件在你电脑、账号在你手里、不依赖任何 AI 平台。
全程免费，照着下面 5 步做，大约 20 分钟。

---

## 开始前：确认文件

打开文件夹 `english-tutor-standalone`，里面应该是这样：

```
english-tutor-standalone/
├── index.html          网站首页
├── admin.html          管理后台
├── content.json        网站内容（后台改的就是它）
└── assets/
    ├── style.css       网站样式
    ├── admin.css       后台样式
    ├── app.js          首页逻辑
    └── admin.js        后台逻辑
```

---

## 第 1 步：注册 GitHub（免费）

1. 打开 https://github.com/signup
2. 用邮箱注册，设置一个密码
3. 验证邮箱

---

## 第 2 步：创建一个仓库并上传网站文件

1. 登录 GitHub，点右上角 `+` → `New repository`
2. Repository name 填：`tutor-website`（随便起，记住它）
3. 选中 **Public**（公开，这样免费托管才能用）
4. **不要**勾选 "Add a README file"
5. 点 `Create repository`

6. 在接下来页面点 **uploading an existing file**（上传已有文件）
7. 把 `english-tutor-standalone` 文件夹里的**全部文件和 assets 文件夹**拖进去
   - 注意：是拖文件夹里面的东西，不是拖这个文件夹本身
   - 上传后应该是 `index.html` 在根目录，`assets/` 也在根目录
8. 拉到页面底部，点 `Commit changes`

---

## 第 3 步：用 Cloudflare Pages 上线（免费，永久）

1. 注册 Cloudflare：https://dash.cloudflare.com/sign-up
2. 登录后，左侧菜单找到 **Workers & Pages** → 点 **Create** → 选 **Pages** 标签 → 点 **Connect to Git**
3. 首次会要求连接 GitHub，点 **Connect GitHub**，按提示授权（选 All repositories 或只选刚才那个仓库）
4. 选中你刚建的 `tutor-website` 仓库 → 点 **Begin setup**
5. 填写部署设置：
   - Project name：随便填，比如 `xingrui-english`（这决定你的网址）
   - Production branch：`main`（或 `master`，看你仓库默认分支叫什么）
   - Build command：**留空**（很重要，不要填）
   - Build output directory：填 `/`（根目录）
6. 点 **Save and Deploy**
7. 等 1-2 分钟，出现 **Success** 后，会给你一个网址，类似：
   `https://xingrui-english.pages.dev`
   **这就是你的公开网址**，发给任何人都能打开。

> 以后每次在后台改内容保存，Cloudflare 会自动重新部署，约 1 分钟后网站更新，你什么都不用做。

---

## 第 4 步：生成后台令牌（让后台能改网站内容）

1. 打开 https://github.com/settings/tokens
2. 点 **Generate new token** → **Generate new token (classic)**
3. Note 填：`网站后台`
4. Expiration 选 **No expiration**（永不过期）
5. 勾选权限：**repo**（整个一组，展开后子项会自动全选）
6. 拉到底点 **Generate token**
7. **立刻复制那串 token**（只显示一次，关掉就没了）

---

## 第 5 步：配置后台并填邮箱

### 5.1 打开后台
访问：`https://xingrui-english.pages.dev/admin.html`（把网址换成你自己的）

### 5.2 填写连接信息
- GitHub 用户名：你的 GitHub 用户名
- 仓库名：`tutor-website`
- 分支名：`main`（或你的实际分支）
- GitHub 访问令牌：粘贴第 4 步复制的 token
- 点 **连接并加载网站内容**

成功后会看到 8 个编辑区块，所有网站文字都能改。

### 5.3 填接收邮箱（重要）
在"网站基本信息"区块，找到 **接收咨询的邮箱**，把 `YOUR_EMAIL@example.com` 改成你的真实邮箱，然后点 **保存并发布**。

> 访客提交咨询后，内容会直接发到这个邮箱。第一次收到留言时，邮箱里会有一封 FormSubmit 的确认邮件，点一下里面的链接激活，以后就能正常收到了。

### 5.4 填电话微信（可选）
在"联系方式"区块填上电话、微信，网站上就会显示出来。

---

## 日常使用

**改网站内容：** 打开 `你的网址/admin.html` → 改文字 → 点"保存并发布" → 约 1 分钟后刷新网站即可看到。

**看访客留言：** 直接看你的邮箱，留言会发到这里。

**收费标准：** 不要填在后台任何字段里。有人咨询时你自己私聊报价。

---

## 想要自己的独立域名？（可选）

如果你已经买了域名（比如 `www.xingrui.com`）：

1. Cloudflare Pages 项目 → **Custom domains** → **Set up a custom domain**
2. 填入你的域名，按提示在域名商那里添加一条 CNAME 记录指向 Cloudflare 给的地址
3. 等 DNS 生效（几分钟到几小时），就能用你自己的域名访问了

没域名也没关系，`xxx.pages.dev` 这个网址是永久免费、正常可用的。

---

## 常见问题

**Q：这真的永久免费吗？**
A：GitHub 公开仓库免费，Cloudflare Pages 免费额度对个人网站完全够用，FormSubmit 免费。没有到期时间。

**Q：需要我一直开着电脑吗？**
A：不需要。文件在云端，任何时候都能访问。

**Q：后台令牌安全吗？**
A：令牌只保存在你自己浏览器里，不会上传到网站。别人打开 `admin.html` 只看到空白登录框，没有你的令牌什么也改不了。

**Q：换了电脑怎么办？**
A：在新电脑打开后台，重新填一次用户名、仓库名、令牌即可（令牌在 GitHub 后台一直有效）。

**Q：不小心改错了能恢复吗？**
A：能。GitHub 仓库有完整的修改历史，在仓库页面点 `History` 可以找回任何旧版本。
