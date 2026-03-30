import type { Meta, StoryObj } from '@storybook/react'
import { Button } from './Button'

const meta: Meta<typeof Button> = {
  title: 'Atoms/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'danger', 'ghost'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
}

export default meta
type Story = StoryObj<typeof Button>

// --- Variants ---

export const Primary: Story = {
  args: { label: 'Primary', variant: 'primary' },
}

export const Secondary: Story = {
  args: { label: 'Secondary', variant: 'secondary' },
}

export const Danger: Story = {
  args: { label: 'Danger', variant: 'danger' },
}

export const Ghost: Story = {
  args: { label: 'Ghost', variant: 'ghost' },
}

// --- Sizes ---

export const Small: Story = {
  args: { label: 'Small', size: 'sm' },
}

export const Medium: Story = {
  args: { label: 'Medium', size: 'md' },
}

export const Large: Story = {
  args: { label: 'Large', size: 'lg' },
}

// --- States ---

export const Disabled: Story = {
  args: { label: 'Disabled', disabled: true },
}

export const Loading: Story = {
  args: { label: 'Loading…', loading: true },
}
