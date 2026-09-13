import crypto from 'node:crypto';
import https from 'node:https';
import { z } from 'zod';

export const HfS3ConfigSchema = z.object({
  accessKeyId: z.string().min(1, 'Access Key ID obrigatório'),
  secretAccessKey: z.string().min(1, 'Secret Access Key obrigatório'),
  endpoint: z.string().url('Endpoint URL inválido'),
  region: z.string().default('us-east-1'),
});

export type HfS3Config = z.infer<typeof HfS3ConfigSchema>;

export const S3ObjectMetaSchema = z.object({
  key: z.string().min(1),
  size: z.number().nonnegative(),
  lastModified: z.string().optional(),
  etag: z.string().optional(),
});

export type S3ObjectMeta = z.infer<typeof S3ObjectMetaSchema>;

export class HuggingFaceS3Client {
  private config: HfS3Config;

  constructor(config: HfS3Config) {
    this.config = HfS3ConfigSchema.parse(config);
  }

  public signRequest(opts: {
    method: string;
    path: string;
    payload?: string | Buffer;
    contentType?: string;
    date?: Date;
  }): {
    url: URL;
    headers: Record<string, string>;
  } {
    const url = new URL(this.config.endpoint);
    const host = url.host;
    const cleanSubPath = opts.path ? (opts.path.startsWith('/') ? opts.path : `/${opts.path}`) : '';
    const basePath = url.pathname.replace(/\/$/, '');
    const fullPath = `${basePath}${cleanSubPath}` || '/';
    const region = this.config.region;
    const service = 's3';

    const now = opts.date || new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
    const dateStamp = amzDate.substring(0, 8);

    const payload = opts.payload || '';
    const payloadHash = crypto.createHash('sha256').update(payload).digest('hex');

    const headers: Record<string, string> = {
      host: host,
      'x-amz-date': amzDate,
      'x-amz-content-sha256': payloadHash,
    };

    if (opts.contentType) {
      headers['content-type'] = opts.contentType;
    }

    const signedHeaders = Object.keys(headers).sort().join(';');
    const canonicalHeaders = Object.keys(headers)
      .sort()
      .map((k) => `${k.toLowerCase()}:${headers[k]}\n`)
      .join('');

    const canonicalRequest = [
      opts.method.toUpperCase(),
      encodeURI(fullPath),
      '', // query string
      canonicalHeaders,
      signedHeaders,
      payloadHash,
    ].join('\n');

    const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
    const stringToSign = [
      'AWS4-HMAC-SHA256',
      amzDate,
      credentialScope,
      crypto.createHash('sha256').update(canonicalRequest).digest('hex'),
    ].join('\n');

    const hmac = (k: Buffer | string, d: string) => crypto.createHmac('sha256', k).update(d, 'utf8').digest();
    const kDate = hmac('AWS4' + this.config.secretAccessKey, dateStamp);
    const kRegion = hmac(kDate, region);
    const kService = hmac(kRegion, service);
    const kSigning = hmac(kService, 'aws4_request');
    const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

    headers['Authorization'] = `AWS4-HMAC-SHA256 Credential=${this.config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

    return {
      url: new URL(fullPath, this.config.endpoint),
      headers,
    };
  }

  public async putObject(bucket: string, key: string, data: string | Buffer, contentType = 'application/octet-stream'): Promise<boolean> {
    const cleanKey = key.startsWith('/') ? key : `/${key}`;
    const cleanBucket = bucket.replace(/^\/+|\/+$/g, '');
    const path = `/${cleanBucket}${cleanKey}`;

    const { url, headers } = this.signRequest({
      method: 'PUT',
      path,
      payload: data,
      contentType,
    });

    return new Promise((resolve, reject) => {
      const req = https.request(
        {
          hostname: url.hostname,
          port: 443,
          path: url.pathname + url.search,
          method: 'PUT',
          headers,
        },
        (res) => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            resolve(true);
          } else {
            resolve(false);
          }
        }
      );
      req.on('error', reject);
      req.write(data);
      req.end();
    });
  }

  public async getObject(bucket: string, key: string): Promise<string | null> {
    const cleanKey = key.startsWith('/') ? key : `/${key}`;
    const cleanBucket = bucket.replace(/^\/+|\/+$/g, '');
    const path = `/${cleanBucket}${cleanKey}`;

    const { url, headers } = this.signRequest({
      method: 'GET',
      path,
    });

    return new Promise((resolve, reject) => {
      const req = https.request(
        {
          hostname: url.hostname,
          port: 443,
          path: url.pathname + url.search,
          method: 'GET',
          headers,
        },
        (res) => {
          if (res.statusCode === 200) {
            let body = '';
            res.on('data', (chunk) => (body += chunk));
            res.on('end', () => resolve(body));
          } else {
            resolve(null);
          }
        }
      );
      req.on('error', reject);
      req.end();
    });
  }
}
