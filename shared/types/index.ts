/**
 * Shared TypeScript types for TechNews Platform
 * Used by both frontend and backend
 */

// ============================================
// API Response Types
// ============================================

export interface SuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ============================================
// Entity Types
// ============================================

export interface Admin {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    articles: number;
  };
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    articles: number;
  };
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  imageUrl: string | null;
  videoUrl: string | null;
  published: boolean;
  publishedAt: string | null;
  views: number;
  createdAt: string;
  updatedAt: string;
  categoryId: string;
  authorId: string;
  category?: Category;
  author?: Admin;
  tags?: Tag[];
}

// ============================================
// Request/Input Types
// ============================================

export interface LoginInput {
  email: string;
  password: string;
}

export interface CreateArticleInput {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  categoryId: string;
  tagIds?: string[];
  published?: boolean;
}

export interface UpdateArticleInput {
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  categoryId?: string;
  tagIds?: string[];
}

export interface CreateCategoryInput {
  name: string;
  slug?: string;
  description?: string | null;
}

export interface UpdateCategoryInput {
  name?: string;
  slug?: string;
  description?: string | null;
}

export interface CreateTagInput {
  name: string;
  slug?: string;
}

export interface UpdateTagInput {
  name?: string;
  slug?: string;
}

// ============================================
// Query Types
// ============================================

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface ArticleFilters extends PaginationQuery {
  status?: 'all' | 'published' | 'draft';
  categoryId?: string;
  tagId?: string;
  search?: string;
  sort?: 'latest' | 'oldest' | 'views' | 'title';
}

export interface SearchQuery extends PaginationQuery {
  q: string;
}

// ============================================
// JWT Types
// ============================================

export interface JWTPayload {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

// ============================================
// Dashboard Types
// ============================================

export interface DashboardStats {
  totalArticles: number;
  totalPublished: number;
  totalDraft: number;
  totalViews: number;
  totalCategories: number;
  totalTags: number;
}
