# m-dapp

本项目基于 **Vue 3 + Vite**，集成了 shadcn-vue 组件库、Tailwind CSS，适合现代 DApp 前端开发， 兼容PC和H5（H5优先）。

## 目录结构

```
src/
  components/           // 全局组件
    Navbar.vue          // 顶部导航栏
    Footer.vue          // 底部页脚
    ui/                 // shadcn-vue 组件（如 Button）
      button/
        Button.vue
        index.js
  views/                // 页面视图
    Home.vue            // 首页
    Orders.vue          // 订单
    Liquidity.vue       // 流动性
    Staking.vue         // 质押
    About.vue           // 关于我们
  router/
    index.js            // 路由配置
  App.vue               // 应用入口
  main.js               // 入口文件
  style.css             // 全局样式
```

## 路由设计

- `/`         首页
- `/orders`   订单
- `/liquidity`流动性
- `/staking`  质押
- `/about`    关于我们

## 全局组件

- **Navbar**：顶部导航，包含所有页面的路由链接
- **Footer**：底部页脚

## UI 组件

- 通过 `npx shadcn-vue@latest add <component>` 命令添加，源码位于 `src/components/ui/`，可自定义

## 样式

- 使用 [Tailwind CSS](https://tailwindcss.com/)，配置见 `tailwind.config.js`
- 全局样式入口：`src/style.css`

## 启动与开发

```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# 构建生产包
npm run build

# 预览生产包
npm run preview
```

## 依赖

- vue 3.x
- vite
- tailwindcss
- shadcn-vue
- 其他依赖详见 `package.json`

## 其他说明

- 组件和页面均采用 `<script setup>` 语法糖
- 路由采用 `vue-router`，配置见 `src/router/index.js`
- 组件可按需扩展和自定义

<!-- asc60b0c68051b00ca7
as1833bb46b41534b7a6 -->

