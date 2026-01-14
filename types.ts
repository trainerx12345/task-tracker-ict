import React from 'react';

export interface User {
  id: string;
  name: string;
  avatar: string; // Color or image url
}

export type StatusType = 'In Progress' | 'Maintenance' | 'Done' | 'Planning' | 'Backlog';
export type PriorityType = 'High' | 'Medium' | 'Low';
export type QuarterKey = 'Q1' | 'Q2' | 'Q3' | 'Q4';
export type MonthKey = 'jan' | 'feb' | 'mar' | 'apr' | 'may' | 'jun' | 'jul' | 'aug' | 'sep' | 'oct' | 'nov' | 'dec';

export interface Comment {
  id: string;
  userId: string;
  text: string;
  timestamp: Date;
}

export interface ProjectUpdate {
  id: string;
  userId: string;
  action: string;
  timestamp: Date;
  projectId?: string; // Optional reference for global feed
  projectName?: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'file' | 'link';
  url: string;
  addedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  assignees: User[];
  status: StatusType;
  quarter?: QuarterKey; // Grouping by quarter
  month?: MonthKey;     // Grouping by month
}

export interface MonthlyMetric {
  jan?: number; feb?: number; mar?: number; q1?: number;
  apr?: number; may?: number; jun?: number; q2?: number;
  jul?: number; aug?: number; sep?: number; q3?: number;
  oct?: number; nov?: number; dec?: number; q4?: number;
}

export interface ProjectMetrics {
  target: MonthlyMetric;
  accomplishment: MonthlyMetric;
}

export interface Project {
  id: string;
  name: string;
  icon: string;
  coverImage?: string;
  status: StatusType;
  owner: User[];
  priority: PriorityType;
  duration: string;
  startDate: Date; 
  endDate: Date;
  isOngoing?: boolean; 
  
  metrics: ProjectMetrics; // New structured metrics
  
  tasks: Task[];
  description?: string; // Short description
  about?: string; // Long content
  comments: Comment[]; 
  history: ProjectUpdate[]; 
  attachments: Attachment[];
}

export interface NavItem {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
}