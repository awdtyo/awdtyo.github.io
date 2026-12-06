export interface HomelabHardware {
  id: number;
  name: string;
  description: string;
}

export interface HomelabService {
  id: number;
  name: string;
  description: string;
}

export interface HomelabInfoCategory {
  label: string;
  count: number;
  icon: string;
}

export const homelabHardware: HomelabHardware[] = [
  {
    id: 1,
    name: "Raspberry Pi 5",
    description: "Single-board computer for self-hosting and experiments",
  },
  {
    id: 2,
    name: "Arduino Uno Q",
    description: "Microcontroller board for hardware experiments",
  },
  {
    id: 3,
    name: "ESP32",
    description: "Wi-Fi and Bluetooth enabled microcontroller",
  },
  {
    id: 4,
    name: "Raspberry Pi Pico",
    description: "Low-cost microcontroller for embedded projects",
  },
];

export const homelabServices: HomelabService[] = [
  {
    id: 1,
    name: "NAS",
    description: "Personal network-attached storage",
  },
  {
    id: 2,
    name: "Jellyfin",
    description: "Self-hosted media server",
  },
  {
    id: 3,
    name: "Vaultwarden",
    description: "Self-hosted password manager",
  },
  {
    id: 4,
    name: "OpenMausBot",
    description: "Personal bot project",
  },
  {
    id: 5,
    name: "Athena",
    description: "Personal AI assistant",
  },
];

export const homelabInfoCategories: HomelabInfoCategory[] = [
  { label: "Hardware", count: 4, icon: "cpu" },
  { label: "Services", count: 5, icon: "server" },
  { label: "Infrastructure", count: 2, icon: "network" },
  { label: "Experiments", count: 3, icon: "flask-conical" },
];