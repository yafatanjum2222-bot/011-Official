import { LucideIcon } from 'lucide-react';

export type AppId = 'dashboard' | 'explorer' | 'notepad' | 'calculator' | 'weather' | 'settings' | 'minesweeper' | 'browser';

export interface AppWindow {
  id: AppId;
  title: string;
  icon: string; // Icon name from lucide
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minWidth?: number;
  minHeight?: number;
}

export interface FSNode {
  id: string;
  name: string;
  isDirectory: boolean;
  parentId: string | null;
  content?: string;
  type?: 'text' | 'image' | 'folder' | 'shortcut';
  filePath?: string;
  icon?: string;
  childrenIds?: string[];
  size?: string;
  updatedAt: string;
}

export interface VirtualFileSystem {
  [id: string]: FSNode;
}

export interface SystemProcess {
  pid: number;
  name: string;
  cpu: number;
  ram: number; // in MB
  status: 'Running' | 'Suspended';
}

export interface DesktopWallpaper {
  id: string;
  name: string;
  class: string; // Tailwind class or image url
  style?: Record<string, string>;
}

export interface SystemSettings {
  theme: 'light' | 'dark';
  accentColor: string;
  wallpaperId: string;
  soundsEnabled: boolean;
  animationsEnabled: boolean;
  taskbarAlignment: 'center' | 'left';
}
