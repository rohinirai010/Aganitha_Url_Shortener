export interface Link {
  id: number;
  code: string;
  target_url: string;
  total_clicks: number;
  last_clicked: string | null;
  created_at: string;
}

export interface CreateLinkRequest {
  targetUrl: string;
  customCode?: string;
}

export interface CreateLinkResponse {
  code: string;
  targetUrl: string;
  shortUrl: string;
}

export interface ErrorResponse {
  error: string;
}
