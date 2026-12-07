export interface Rubric {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  rubric_id: string | null;
  created_by: string;
  status?: "draft" | "scheduled" | "published";
  publish_at?: string | null;
  head: string;
  rubric?: Rubric;
  media: Media[];
  created_at: string;
  updated_at: string;
}

export interface Media {
  id: string;
  title: string;
  description: string | null;
  type: 'image' | 'video' | 'audio';
  url: string;
  youtubeUrl?: string;
  filename: string;
  size: number;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'super_admin';
  created_at: string;
  updated_at: string;
}

export interface CreateArticleData {
  title: string;
  content: string;
  rubricId: string;
  head: string;
  media?: File[];
}

export interface CreateRubricData {
  name: string;
  description: string;
}

export interface CreateMediaData {
  title: string;
  youtubeUrl: string;
  file: File;
  rubricId?: string;
}

export interface CreateAdminData {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'super_admin';
}

interface DashboardActivity {
  title: string | null;
  type: string;
  action: string;
  time: string | null;
}

export interface DashboardOverview {
  overview: {
    lasts?: DashboardActivity[];
    recent?: DashboardActivity[];
  };
}

export type ViewPeriod = "week" | "month" | "year";

export interface RubricAnalytics {
  periods: Record<ViewPeriod | "today", string>;
  timeline: { day: string; rubricId: string; views: number }[];
  rubrics: {
    id: string;
    name: string;
    articles: number;
    views: Record<ViewPeriod, number>;
  }[];
}
