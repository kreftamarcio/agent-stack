import axios, { type AxiosInstance, type AxiosError } from "axios";

export interface RateLimitStatus {
  callCountPercent: number;
  cpuTimePercent: number;
  totalTimePercent: number;
  estimatedTimeToResetMinutes: number;
}

export class InstagramClient {
  private igClient: AxiosInstance;
  private fbClient: AxiosInstance;
  public lastRateLimit: RateLimitStatus | null = null;

  constructor(
    private igToken: string,
    private fbToken?: string,
    private apiVersion: string = "v21.0"
  ) {
    this.igClient = axios.create({
      baseURL: `https://graph.instagram.com/${this.apiVersion}`,
      params: { access_token: this.igToken },
      timeout: 30000,
    });

    this.fbClient = axios.create({
      baseURL: `https://graph.facebook.com/${this.apiVersion}`,
      params: this.fbToken ? { access_token: this.fbToken } : {},
      timeout: 30000,
    });

    this.setupInterceptors(this.igClient, "Instagram");
    this.setupInterceptors(this.fbClient, "Facebook");
  }

  private setupInterceptors(client: AxiosInstance, provider: string) {
    client.interceptors.response.use(
      (response) => {
        // Meta returns X-Business-Use-Case-Usage or X-App-Usage
        const usageHeader =
          response.headers["x-business-use-case-usage"] ||
          response.headers["x-app-usage"];

        if (usageHeader) {
          try {
            const parsed =
              typeof usageHeader === "string"
                ? JSON.parse(usageHeader)
                : usageHeader;
            if (Array.isArray(parsed) && parsed.length > 0) {
              const first = parsed[0];
              this.lastRateLimit = {
                callCountPercent: first.call_count || 0,
                cpuTimePercent: first.total_cputime || 0,
                totalTimePercent: first.total_time || 0,
                estimatedTimeToResetMinutes: first.estimated_time_to_regain_access || 0,
              };
            } else if (typeof parsed === "object") {
              this.lastRateLimit = {
                callCountPercent: parsed.call_count || 0,
                cpuTimePercent: parsed.total_cputime || 0,
                totalTimePercent: parsed.total_time || 0,
                estimatedTimeToResetMinutes: parsed.estimated_time_to_regain_access || 0,
              };
            }
          } catch {
            // Ignore parse errors on telemetry headers
          }
        }
        return response;
      },
      (error: AxiosError) => {
        if (error.response?.data) {
          const apiError = error.response.data as {
            error?: {
              message?: string;
              type?: string;
              code?: number;
              error_subcode?: number;
              error_user_title?: string;
              error_user_msg?: string;
            };
          };
          const msg =
            apiError.error?.error_user_msg ||
            apiError.error?.message ||
            error.message;
          const code = apiError.error?.code ? ` [Code ${apiError.error.code}]` : "";
          throw new Error(`[${provider} Graph API Error${code}]: ${msg}`);
        }
        throw new Error(`[${provider} Network Error]: ${error.message}`);
      }
    );
  }

  async getIg<T = any>(path: string, params: Record<string, any> = {}): Promise<T> {
    const res = await this.igClient.get<T>(path, { params });
    return res.data;
  }

  async postIg<T = any>(path: string, data: Record<string, any> = {}, params: Record<string, any> = {}): Promise<T> {
    const res = await this.igClient.post<T>(path, data, { params });
    return res.data;
  }

  async deleteIg<T = any>(path: string, params: Record<string, any> = {}): Promise<T> {
    const res = await this.igClient.delete<T>(path, { params });
    return res.data;
  }

  async getFb<T = any>(path: string, params: Record<string, any> = {}): Promise<T> {
    if (!this.fbToken) {
      throw new Error(
        "Facebook Graph API token (INSTAGRAM_FB_ACCESS_TOKEN) is not configured. This endpoint requires Facebook Graph access."
      );
    }
    const res = await this.fbClient.get<T>(path, { params });
    return res.data;
  }

  async postFb<T = any>(path: string, data: Record<string, any> = {}, params: Record<string, any> = {}): Promise<T> {
    if (!this.fbToken) {
      throw new Error(
        "Facebook Graph API token (INSTAGRAM_FB_ACCESS_TOKEN) is not configured. This endpoint requires Facebook Graph access."
      );
    }
    const res = await this.fbClient.post<T>(path, data, { params });
    return res.data;
  }

  async refreshInstagramToken(): Promise<{ access_token: string; token_type: string; expires_in: number }> {
    const res = await this.igClient.get("https://graph.instagram.com/refresh_access_token", {
      params: {
        grant_type: "ig_refresh_token",
        access_token: this.igToken,
      },
    });
    return res.data;
  }
}
