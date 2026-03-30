import type { StorybookConfig } from '@storybook/react-vite'
import tailwindcss from '@tailwindcss/vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  framework: '@storybook/react-vite',
  addons: ['@storybook/addon-essentials'],
  viteFinal: (config) => {
    config.plugins ??= []
    config.plugins.push(tailwindcss())
    config.esbuild ??= {}
    config.esbuild.jsx = 'automatic'
    return config
  },
}

export default config
