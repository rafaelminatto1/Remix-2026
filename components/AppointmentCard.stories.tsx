import type { Meta, StoryObj } from "@storybook/react";
import type { Appointment } from "../types";
import AppointmentCard from "./AppointmentCard";

const baseAppointment: Appointment = {
  id: "apt_001",
  patientId: "pat_001",
  patientName: "Maria Silva",
  physioId: "phys_001",
  physioName: "Dr. João Santos",
  clinicId: "clinic_001",
  date: "2026-04-17",
  startTime: "09:00",
  endTime: "10:00",
  status: "scheduled",
  type: "Fisioterapia",
  notes: "",
  color: "#3b82f6",
  column: 0,
  top: 0,
  height: 60,
};

const meta: Meta<typeof AppointmentCard> = {
  title: "Clinical/AppointmentCard",
  component: AppointmentCard,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  args: {
    appointment: baseAppointment,
  },
};

export default meta;
type Story = StoryObj<typeof AppointmentCard>;

export const Scheduled: Story = {};

export const Confirmed: Story = {
  args: {
    appointment: { ...baseAppointment, status: "confirmed" },
  },
};

export const Cancelled: Story = {
  args: {
    appointment: { ...baseAppointment, status: "cancelled" },
  },
};

export const Completed: Story = {
  args: {
    appointment: { ...baseAppointment, status: "completed" },
  },
};
