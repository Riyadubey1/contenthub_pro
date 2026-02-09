import { Content, ContentStatus, PaginatedResponse, LoginCredentials, AuthResponse, User } from "@/types/api";

// Simulated delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock data
const mockUser: User = {
  id: 1,
  name: "Riya",
  email: "riyaupa123@gmail.com",
};

let mockContents: Content[] = [
  { id: 1, title: "Getting Started with React", description: "A comprehensive guide to building modern web applications with React. Covers components, hooks, state management, and best practices for production apps.", status: "published", created_at: "2026-01-15T10:30:00Z", updated_at: "2026-01-20T14:00:00Z" },
  { id: 2, title: "Understanding TypeScript Generics", description: "Deep dive into TypeScript generics and how they can make your code more reusable and type-safe.", status: "published", created_at: "2026-01-18T09:00:00Z", updated_at: "2026-01-25T11:30:00Z" },
  { id: 3, title: "CSS Grid Layout Mastery", description: "Learn how to create complex layouts with CSS Grid, including responsive patterns and real-world examples.", status: "draft", created_at: "2026-01-22T16:45:00Z", updated_at: "2026-01-22T16:45:00Z" },
  { id: 4, title: "API Design Best Practices", description: "Guidelines for building RESTful APIs that are easy to use, maintain, and scale.", status: "archived", created_at: "2026-01-10T08:00:00Z", updated_at: "2026-02-01T09:00:00Z" },
  { id: 5, title: "State Management Patterns", description: "Comparing different state management approaches in React: Context, Redux, Zustand, and Jotai.", status: "draft", created_at: "2026-02-01T13:20:00Z", updated_at: "2026-02-01T13:20:00Z" },
  { id: 6, title: "Testing React Applications", description: "A practical guide to unit testing, integration testing, and end-to-end testing in React applications.", status: "published", created_at: "2026-01-28T10:00:00Z", updated_at: "2026-02-03T15:00:00Z" },
  { id: 7, title: "Performance Optimization Tips", description: "Techniques for optimizing React app performance including code splitting, memoization, and lazy loading.", status: "draft", created_at: "2026-02-04T11:00:00Z", updated_at: "2026-02-04T11:00:00Z" },
  { id: 8, title: "Docker for Frontend Developers", description: "An introduction to Docker containers for frontend developers, covering development environments and CI/CD.", status: "archived", created_at: "2025-12-20T09:30:00Z", updated_at: "2026-01-05T14:00:00Z" },
  { id: 9, title: "Accessibility in Web Applications", description: "Making your web applications accessible to all users with ARIA attributes, keyboard navigation, and semantic HTML.", status: "published", created_at: "2026-02-02T08:30:00Z", updated_at: "2026-02-06T10:00:00Z" },
  { id: 10, title: "GraphQL vs REST", description: "A comparison of GraphQL and REST API architectures with pros, cons, and use cases for each approach.", status: "draft", created_at: "2026-02-05T14:00:00Z", updated_at: "2026-02-05T14:00:00Z" },
  { id: 11, title: "Micro-Frontends Architecture", description: "Breaking down monolithic frontends into smaller, independently deployable applications.", status: "published", created_at: "2026-01-12T07:00:00Z", updated_at: "2026-01-30T16:00:00Z" },
  { id: 12, title: "Web Security Fundamentals", description: "Essential security concepts every web developer should know: XSS, CSRF, CSP, and secure authentication.", status: "archived", created_at: "2025-12-15T10:00:00Z", updated_at: "2026-01-02T12:00:00Z" },
];

let nextId = 13;

const TOKEN_KEY = "cms_auth_token";
const TOKEN_EXPIRY_KEY = "cms_token_expiry";
const MOCK_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock-token";
const TOKEN_DURATION = 60 * 60 * 1000; // 1 hour

// Auth APIs
export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    await delay(800);
    if (credentials.email === "riyaupa123@gmail.com" && credentials.password === "riyaupa123") {
      const expiry = Date.now() + TOKEN_DURATION;
      localStorage.setItem(TOKEN_KEY, MOCK_TOKEN);
      localStorage.setItem(TOKEN_EXPIRY_KEY, expiry.toString());
      return { token: MOCK_TOKEN, user: mockUser };
    }
    throw new Error("Invalid email or password");
  },

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
  },

  getToken(): string | null {
    const token = localStorage.getItem(TOKEN_KEY);
    const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);
    if (!token || !expiry) return null;
    if (Date.now() > parseInt(expiry)) {
      this.logout();
      return null;
    }
    return token;
  },

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  },

  getUser(): User | null {
    return this.isAuthenticated() ? mockUser : null;
  },
};

// Content APIs
export const contentService = {
  async getContents(params: {
    page?: number;
    per_page?: number;
    search?: string;
    status?: ContentStatus | "all";
    sort_by?: "created_at" | "updated_at" | "title";
    sort_order?: "asc" | "desc";
  }): Promise<PaginatedResponse<Content>> {
    await delay(600);
    if (!authService.isAuthenticated()) throw new Error("Unauthorized");

    let filtered = [...mockContents];

    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(c => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
    }

    if (params.status && params.status !== "all") {
      filtered = filtered.filter(c => c.status === params.status);
    }

    const sortBy = params.sort_by || "created_at";
    const sortOrder = params.sort_order || "desc";
    filtered.sort((a, b) => {
      const aVal = sortBy === "title" ? a.title : a[sortBy];
      const bVal = sortBy === "title" ? b.title : b[sortBy];
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortOrder === "asc" ? cmp : -cmp;
    });

    const page = params.page || 1;
    const perPage = params.per_page || 6;
    const total = filtered.length;
    const lastPage = Math.ceil(total / perPage);
    const start = (page - 1) * perPage;
    const data = filtered.slice(start, start + perPage);

    return { data, current_page: page, last_page: lastPage, per_page: perPage, total };
  },

  async createContent(payload: { title: string; description: string; status: ContentStatus }): Promise<Content> {
    await delay(500);
    if (!authService.isAuthenticated()) throw new Error("Unauthorized");

    const now = new Date().toISOString();
    const content: Content = { id: nextId++, ...payload, created_at: now, updated_at: now };
    mockContents.unshift(content);
    return content;
  },

  async updateContent(id: number, payload: { title?: string; description?: string; status?: ContentStatus }): Promise<Content> {
    await delay(500);
    if (!authService.isAuthenticated()) throw new Error("Unauthorized");

    const idx = mockContents.findIndex(c => c.id === id);
    if (idx === -1) throw new Error("Content not found");

    mockContents[idx] = { ...mockContents[idx], ...payload, updated_at: new Date().toISOString() };
    return mockContents[idx];
  },

  async updateStatus(id: number, status: ContentStatus): Promise<Content> {
    return this.updateContent(id, { status });
  },

  async getContent(id: number): Promise<Content> {
    await delay(300);
    if (!authService.isAuthenticated()) throw new Error("Unauthorized");
    const content = mockContents.find(c => c.id === id);
    if (!content) throw new Error("Content not found");
    return content;
  },

  getStats() {
    const total = mockContents.length;
    const published = mockContents.filter(c => c.status === "published").length;
    const drafts = mockContents.filter(c => c.status === "draft").length;
    const archived = mockContents.filter(c => c.status === "archived").length;
    return { total, published, drafts, archived };
  },
};
