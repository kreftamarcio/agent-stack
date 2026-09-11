export declare class InstagramGraphClient {
    private igToken;
    private fbToken?;
    private igClient;
    private fbClient;
    constructor(igToken: string, fbToken?: string | undefined);
    private setupInterceptors;
    getIg(path: string, params?: Record<string, any>): Promise<any>;
    postIg(path: string, data?: Record<string, any>): Promise<any>;
    getFb(path: string, params?: Record<string, any>): Promise<any>;
    postFb(path: string, data?: Record<string, any>): Promise<any>;
}
//# sourceMappingURL=client.d.ts.map