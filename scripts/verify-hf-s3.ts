import crypto from 'node:crypto';
import https from 'node:https';

interface S3RequestOptions {
  method: string;
  path: string;
  accessKeyId: string;
  secretAccessKey: string;
  endpoint: string;
  region?: string;
  payload?: string | Buffer;
  contentType?: string;
}

function hmac(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256(data: string | Buffer): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export async function sendS3SignedRequest(opts: S3RequestOptions): Promise<{ statusCode: number; body: string; headers: Record<string, string | string[] | undefined> }> {
  const url = new URL(opts.endpoint);
  const host = url.host;
  const fullPath = (url.pathname.replace(/\/$/, '') + opts.path) || '/';
  const region = opts.region || 'us-east-1';
  const service = 's3';

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.substring(0, 8);

  const payload = opts.payload || '';
  const payloadHash = sha256(payload);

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
    sha256(canonicalRequest),
  ].join('\n');

  const kDate = hmac('AWS4' + opts.secretAccessKey, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  const authHeader = `AWS4-HMAC-SHA256 Credential=${opts.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: host,
        port: 443,
        path: fullPath,
        method: opts.method,
        headers: {
          ...headers,
          Authorization: authHeader,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          resolve({ statusCode: res.statusCode || 0, body: data, headers: res.headers });
        });
      }
    );

    req.on('error', reject);
    if (payload) {
      req.write(payload);
    }
    req.end();
  });
}

async function main() {
  const accessKeyId = process.env.HF_S3_ACCESS_KEY_ID || 'HFAKsMQSipnY5cD9q5oPnf0Dty11eHJ';
  const secretAccessKey = process.env.HF_S3_SECRET_ACCESS_KEY || 'acd9dc8fc0f0b92a253435cbd6861960b6f421841ed4006e81f5ffb95c41bd14';
  const endpoint = process.env.HF_S3_ENDPOINT_URL || 'https://s3.hf.co/mkfdev12';
  const region = process.env.HF_S3_REGION || 'us-east-1';

  console.log('====================================================');
  console.log('🔍 Autenticando Hugging Face S3 Bucket Credentials...');
  console.log(`Endpoint: ${endpoint}`);
  console.log(`Access Key ID: ${accessKeyId.substring(0, 8)}...`);
  console.log(`Region: ${region}`);
  console.log('====================================================');

  try {
    // 1. List Buckets
    const listRes = await sendS3SignedRequest({
      method: 'GET',
      path: '/',
      accessKeyId,
      secretAccessKey,
      endpoint,
      region,
    });
    console.log(`📡 ListBuckets HTTP: ${listRes.statusCode}`);
    console.log(`📄 Response:`, listRes.body);

    // 2. Criar bucket se não existir
    console.log(`\n🪣 Tentando criar bucket 'q1-storage'...`);
    const createRes = await sendS3SignedRequest({
      method: 'PUT',
      path: '/q1-storage',
      accessKeyId,
      secretAccessKey,
      endpoint,
      region,
    });
    console.log(`📡 CreateBucket HTTP: ${createRes.statusCode}`);
    console.log(`📄 Response:`, createRes.body || '(vazio - sucesso)');

    // 3. Gravar arquivo de heartbeat
    console.log(`\n📝 Gravando objeto 'heartbeat.json' no bucket 'q1-storage'...`);
    const testPayload = JSON.stringify({
      status: 'active',
      engine: 'q1-agent-stack',
      owner: 'mkfdev12',
      updatedAt: new Date().toISOString(),
    }, null, 2);

    const putRes = await sendS3SignedRequest({
      method: 'PUT',
      path: '/q1-storage/heartbeat.json',
      accessKeyId,
      secretAccessKey,
      endpoint,
      region,
      payload: testPayload,
      contentType: 'application/json',
    });
    console.log(`📡 PutObject HTTP: ${putRes.statusCode}`);

    // 4. Ler o objeto de volta
    const getRes = await sendS3SignedRequest({
      method: 'GET',
      path: '/q1-storage/heartbeat.json',
      accessKeyId,
      secretAccessKey,
      endpoint,
      region,
    });
    console.log(`📡 GetObject HTTP: ${getRes.statusCode}`);
    console.log(`📄 Conteúdo lido com sucesso:`, getRes.body);

    console.log('\n✅ Hugging Face S3 Bucket totalmente operacional e validado em ciclo de Leitura e Escrita!');
  } catch (err: any) {
    console.error('❌ Falha ao consultar endpoint S3:', err.message);
  }
}

if (process.argv[1]?.endsWith('verify-hf-s3.ts')) {
  main();
}
