"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstagramGraphClient = void 0;
const axios_1 = __importStar(require("axios"));
class InstagramGraphClient {
    igToken;
    fbToken;
    igClient;
    fbClient;
    constructor(igToken, fbToken) {
        this.igToken = igToken;
        this.fbToken = fbToken;
        this.igClient = axios_1.default.create({
            baseURL: 'https://graph.instagram.com/v21.0',
            params: { access_token: this.igToken },
        });
        if (this.fbToken) {
            this.fbClient = axios_1.default.create({
                baseURL: 'https://graph.facebook.com/v21.0',
                params: { access_token: this.fbToken },
            });
        }
        else {
            // Mock client if no FB token provided
            this.fbClient = axios_1.default.create();
            this.fbClient.interceptors.request.use(() => {
                throw new Error('Facebook Graph API token (INSTAGRAM_FB_ACCESS_TOKEN) is not configured.');
            });
        }
        this.setupInterceptors(this.igClient);
        if (this.fbToken)
            this.setupInterceptors(this.fbClient);
    }
    setupInterceptors(client) {
        client.interceptors.response.use((response) => {
            // Track rate limit headers like X-Business-Use-Case-Usage
            const usageHeader = response.headers['x-business-use-case-usage'];
            if (usageHeader) {
                try {
                    const usage = JSON.parse(usageHeader);
                    // In a real pro server, this would emit an event or log a warning if nearing limits
                }
                catch (e) { }
            }
            return response;
        }, (error) => {
            if (error.response?.data) {
                const apiError = error.response.data;
                throw new Error(`Graph API Error: ${apiError?.error?.message || error.message}`);
            }
            throw error;
        });
    }
    async getIg(path, params = {}) {
        const res = await this.igClient.get(path, { params });
        return res.data;
    }
    async postIg(path, data = {}) {
        const res = await this.igClient.post(path, data);
        return res.data;
    }
    async getFb(path, params = {}) {
        const res = await this.fbClient.get(path, { params });
        return res.data;
    }
    async postFb(path, data = {}) {
        const res = await this.fbClient.post(path, data);
        return res.data;
    }
}
exports.InstagramGraphClient = InstagramGraphClient;
//# sourceMappingURL=client.js.map