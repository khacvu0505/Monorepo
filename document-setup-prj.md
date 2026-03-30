# Monorepo Setup Guide
> Turborepo + Next.js 16 + React 19 + Tailwind v4 + Atomic Design (core-ui)

---

## Yêu cầu
- Node.js >= 20
- npm >= 10

---

## Step 1 — Tạo cấu trúc thư mục

```bash
mkdir my-monorepo
cd my-monorepo
mkdir -p apps/web packages/ui/src/atoms/Button
```

### `.gitignore` (root)
```
node_modules
.next
.turbo
dist
```

---

## Step 2 — Root `package.json`

```json
{
  "name": "my-monorepo",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev":   "turbo dev",
    "build": "turbo build",
    "lint":  "turbo lint"
  },
  "devDependencies": {
    "turbo": "^2.0.0"
  }
}
```

---

## Step 3 — `turbo.json`

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {}
  }
}
```

> `"dependsOn": ["^build"]` — Build `packages/` trước, rồi mới build `apps/`

---

## Step 4 — Root `tsconfig.base.json` (dùng chung)

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true
  }
}
```

---

## Step 5 — Setup `packages/ui` (core-ui)

### `packages/ui/package.json`
```json
{
  "name": "@core/ui",
  "version": "0.0.1",
  "private": true,
  "main": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "peerDependencies": {
    "react": "^19.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "typescript": "^5.0.0"
  }
}
```

> `"main": "./src/index.ts"` — Trỏ thẳng vào source, không cần build riêng

### `packages/ui/tsconfig.json`
```json
{
  "extends": "../../tsconfig.base.json",
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

---

## Step 6 — Tạo Button component

### `packages/ui/src/atoms/Button/Button.tsx`
```tsx
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
export type ButtonSize    = 'sm' | 'md' | 'lg'

export interface ButtonProps {
  label:     string
  variant?:  ButtonVariant
  size?:     ButtonSize
  disabled?: boolean
  loading?:  boolean
  onClick?:  () => void
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:   'bg-blue-600 text-white hover:bg-blue-700 border-transparent',
  secondary: 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300',
  danger:    'bg-red-600 text-white hover:bg-red-700 border-transparent',
  ghost:     'bg-transparent text-blue-600 hover:bg-blue-50 border-transparent',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
}

export function Button({
  label,
  variant  = 'primary',
  size     = 'md',
  disabled = false,
  loading  = false,
  onClick,
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={[
        'inline-flex items-center justify-center gap-2',
        'font-medium rounded-lg border',
        'transition-colors duration-200',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeStyles[size],
      ].join(' ')}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10"
            stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      )}
      {label}
    </button>
  )
}
```

### `packages/ui/src/atoms/Button/index.ts`
```ts
export { Button } from './Button'
export type { ButtonProps, ButtonVariant, ButtonSize } from './Button'
```

### `packages/ui/src/index.ts` — Public API
```ts
// Atoms
export { Button } from './atoms/Button'
export type { ButtonProps, ButtonVariant, ButtonSize } from './atoms/Button'

// Thêm component mới vào đây khi có
// export { Input }  from './atoms/Input'
// export { Select } from './atoms/Select'
```

---

## Step 7 — Setup `apps/web` (Next.js)

### `apps/web/package.json`
```json
{
  "name": "web",
  "private": true,
  "scripts": {
    "dev":   "next dev --port 3000",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "@core/ui": "*",
    "next":      "^16.0.0",
    "react":     "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.0.0",
    "@types/node":          "^22.0.0",
    "@types/react":         "^19.0.0",
    "@types/react-dom":     "^19.0.0",
    "postcss":              "^8.0.0",
    "tailwindcss":          "^4.0.0",
    "typescript":           "^5.0.0"
  }
}
```

> `"@core/ui": "*"` — `*` nghĩa là luôn dùng version mới nhất trong monorepo
> Tailwind v4 không cần `autoprefixer` — đã tích hợp sẵn

### `apps/web/next.config.mjs` ⚠️ Quan trọng
```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@core/ui'],
  // Thiếu dòng này → Next.js không đọc được TypeScript từ packages/ui
}

export default nextConfig
```

> Tailwind v4 **không cần** `tailwind.config.js` — config nằm trong CSS

### `apps/web/postcss.config.mjs`
```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
}

export default config
```

### `apps/web/tsconfig.json`
```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

---

## Step 8 — Tạo pages cho `apps/web`

### `apps/web/app/globals.css` ⚠️ Quan trọng
```css
@import "tailwindcss";
@source "../../../packages/ui/src";
```

> `@source` — Tailwind v4 auto-detect class trong `apps/web`, nhưng cần khai báo thêm path tới `packages/ui` trong monorepo
> Thiếu dòng `@source` → Tailwind không scan class trong packages/ui → mất style

### `apps/web/app/layout.tsx`
```tsx
import './globals.css'

export const metadata = {
  title: 'My App',
  description: 'Monorepo with Turborepo + Next.js',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  )
}
```

### `apps/web/app/page.tsx`
```tsx
'use client'
import { Button } from '@core/ui'
import { useState } from 'react'

export default function HomePage() {
  const [loading, setLoading] = useState(false)

  return (
    <main className="p-12 space-y-6">
      <h1 className="text-2xl font-bold">Button Demo</h1>

      {/* Variants */}
      <div className="flex gap-3">
        <Button label="Primary"   variant="primary" />
        <Button label="Secondary" variant="secondary" />
        <Button label="Danger"    variant="danger" />
        <Button label="Ghost"     variant="ghost" />
      </div>

      {/* Sizes */}
      <div className="flex items-center gap-3">
        <Button label="Small"  size="sm" />
        <Button label="Medium" size="md" />
        <Button label="Large"  size="lg" />
      </div>

      {/* States */}
      <div className="flex gap-3">
        <Button label="Disabled" disabled />
        <Button
          label={loading ? 'Loading...' : 'Click me'}
          loading={loading}
          onClick={() => {
            setLoading(true)
            setTimeout(() => setLoading(false), 2000)
          }}
        />
      </div>
    </main>
  )
}
```

---

## Step 9 — Install & Chạy

```bash
# Từ root folder
npm install

# Chạy tất cả apps
npm run dev

# Hoặc chỉ chạy web
npx turbo dev --filter=web
```

Mở browser: **http://localhost:3000**

---

## Thêm component mới (sau này)

```bash
# 1. Tạo folder
mkdir packages/ui/src/atoms/Input

# 2. Tạo 2 files
# packages/ui/src/atoms/Input/Input.tsx
# packages/ui/src/atoms/Input/index.ts

# 3. Export ra public API
# packages/ui/src/index.ts
export { Input } from './atoms/Input'

# 4. Dùng ngay — không cần làm gì thêm
import { Input } from '@core/ui'
```

---

## Thêm app mới (ví dụ: admin panel)

```bash
# 1. Tạo Next.js app
cd apps && npx create-next-app@latest admin

# 2. Thêm @core/ui vào apps/admin/package.json
"@core/ui": "*"

# 3. Thêm vào apps/admin/next.config.mjs
transpilePackages: ['@core/ui']

# 4. Thêm @source vào apps/admin/app/globals.css
@source "../../../packages/ui/src";

# 5. Install từ root
cd ../.. && npm install
```

---

## Cấu trúc cuối cùng

```
my-monorepo/
├── apps/
│   └── web/
│       ├── app/
│       │   ├── page.tsx
│       │   ├── layout.tsx
│       │   └── globals.css       ← @source packages/ui ⚠️
│       ├── next.config.mjs       ← transpilePackages ⚠️
│       ├── postcss.config.mjs
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   └── ui/
│       ├── src/
│       │   ├── atoms/
│       │   │   └── Button/
│       │   │       ├── Button.tsx
│       │   │       └── index.ts
│       │   └── index.ts          ← Public API
│       ├── tsconfig.json
│       └── package.json
│
├── .gitignore
├── turbo.json
├── tsconfig.base.json            ← Dùng chung
└── package.json                  ← Root workspaces
```

---

## Lỗi thường gặp

| Lỗi | Nguyên nhân | Fix |
|-----|-------------|-----|
| Cannot find module '@core/ui' | Chưa `npm install` từ root | `cd root && npm install` |
| Tailwind class không hoạt động | Thiếu `@source` path tới packages/ui | Thêm `@source "../../../packages/ui/src"` vào `globals.css` |
| TypeScript error khi build | Thiếu `transpilePackages` | Thêm vào `next.config.mjs` |
| Build packages trước apps | Sai thứ tự build | Kiểm tra `dependsOn: ["^build"]` trong turbo.json |