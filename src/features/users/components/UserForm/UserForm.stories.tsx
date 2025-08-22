// src/features/users/components/UserForm.stories.tsx

import type { Meta, StoryObj } from "@storybook/react";
import { UserForm } from "./UserForm";
import type { UserFormData } from "./UserForm";

const meta: Meta<typeof UserForm> = {
  title: "Features/Users/UserForm",
  component: UserForm,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  argTypes: {
    onSubmit: { action: "submitted" },
    isLoading: { control: "boolean" },
  },
  args: {
    onSubmit: (data: UserFormData) => console.log(data),
  },
};
export default meta;

type Story = StoryObj<typeof UserForm>;

export const Empty: Story = {
  args: {},
};

export const PrefilledUser: Story = {
  args: {
    initialData: {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      age: 28,
      role: "user",
      bio: "Apasionada de las matemáticas.",
      website: "https://ada.dev",
      preferences: {
        newsletter: true,
        notifications: true,
        theme: "system",
      },
      terms: true,
    },
  },
};

export const AdminRequiresPhone: Story = {
  args: {
    initialData: {
      firstName: "Linus",
      lastName: "Torvalds",
      email: "linus@example.com",
      age: 35,
      role: "admin",
      // Dejamos phone vacío para mostrar el helper y la validación condicional
      phone: "",
      terms: true,
      preferences: {
        newsletter: false,
        notifications: true,
        theme: "system",
      },
    },
  },
};

export const Loading: Story = {
  args: {
    isLoading: true,
    initialData: {
      firstName: "Grace",
      lastName: "Hopper",
      email: "grace@example.com",
      age: 33,
      role: "moderator",
      terms: true,
      preferences: {
        newsletter: false,
        notifications: true,
        theme: "system",
      },
    },
  },
};

export const Playground: Story = {
  args: {
    initialData: {
      preferences: { newsletter: false, notifications: true, theme: "system" },
      terms: false,
    },
  },
};