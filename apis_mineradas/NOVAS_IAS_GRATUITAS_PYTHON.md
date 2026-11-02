# ⚡ Novas APIs de IA Gratuitas para Bibliotecas Python

> **Filtro Aplicado:** Provedores de altíssima velocidade com Free Tier / Free Credits / Sem Cartão, **excluindo os já mapeados** (Google, Groq, Cerebras, GitHub, Cloudflare, HF, SambaNova, Mistral, DeepSeek oficial e ClickUp Brain).

## 🏆 Tabela Comparativa de Novas IAs Gratuitas

| Provedor | Motor de Hardware | Taxa Estimada | Cota Free / Benefício | Base URL OpenAI Compatible |
| :--- | :--- | :---: | :--- | :--- |
| **NVIDIA NIM (Build.Nvidia)** | NVIDIA H100 / H200 Clusters c/ TensorRT-LLM | `Ultra Rápido (>200 tok/s)` | 1.000 a 5.000 créditos grátis no cadastro sem cartão (40 RPM) | `https://integrate.api.nvidia.com/v1` |
| **SiliconFlow (SiliconCloud)** | Hyperscale AI Cloud com KV-Cache Ultra Otimizado | `Alta Velocidade (~150 tok/s)` | 20 Milhões de tokens grátis no signup + modelos com 1.000 RPM sem cartão | `https://api.siliconflow.com/v1` |
| **Cohere AI (OpenAI Compatible)** | Cohere Command Cloud | `Rápido (~90-140 tok/s)` | Trial Key gratuita com 20 RPM permanente sem cartão | `https://api.cohere.ai/compatibility/v1` |
| **Alibaba Cloud Model Studio (DashScope)** | Alibaba Hyperscale Cluster | `Muito Rápido (~120-180 tok/s)` | Cota gratuita para desenvolvedores internacionais sem cartão | `https://dashscope-intl.aliyuncs.com/compatible-mode/v1` |
| **Z.AI (Zhipu AI / GLM Open Platform)** | Ascend & NVIDIA Hybrid Cloud | `Ultra Rápido (>200 tok/s)` | Modelos GLM-4-Flash com custo $0.00 permanente no Free Tier | `https://api.z.ai/api/paas/v4` |
| **Chutes.ai** | Decentralized Bare-Metal GPU Network | `Alta Velocidade (~130 tok/s)` | Free Tier para desenvolvedores com microserviços abertos | `https://llm.chutes.ai/v1` |
| **Novita AI** | Elastic GPU Cloud | `Rápido (~100-160 tok/s)` | Créditos iniciais gratuitos sem cartão para testes de LLM | `https://api.novita.ai/openai` |
| **OVHcloud AI Endpoints** | OVH Sovereign European Cloud | `Médio (~60-100 tok/s)` | Endpoint público sem chave necessária (2 RPM rate limit) | `https://endpoints.ai.cloud.ovh.net` |

---

## 🐍 Código Python Drop-In (OpenAI SDK & HTTPX)

Todas essas APIs utilizam o padrão OpenAI (`/v1/chat/completions`). Você pode usá-las diretamente em seus scripts Python trocando apenas o `base_url` e `api_key`:

### 🔹 NVIDIA NIM (Build.Nvidia)
* **Onde obter a chave:** [https://build.nvidia.com](https://build.nvidia.com)
* **Modelos de Destaque:** `meta/llama-3.3-70b-instruct, deepseek-ai/deepseek-r1, nvidia/llama-3.1-nemotron-70b-instruct`

```python
from openai import OpenAI
client = OpenAI(base_url='https://integrate.api.nvidia.com/v1', api_key=os.getenv('NVIDIA_NIM_KEY'))
resp = client.chat.completions.create(model='meta/llama-3.3-70b-instruct', messages=[{'role':'user','content':'Ola'}])
```

### 🔹 SiliconFlow (SiliconCloud)
* **Onde obter a chave:** [https://cloud.siliconflow.com](https://cloud.siliconflow.com)
* **Modelos de Destaque:** `deepseek-ai/DeepSeek-V3, deepseek-ai/DeepSeek-R1, Qwen/Qwen2.5-Coder-32B-Instruct, meta-llama/Llama-3.3-70B-Instruct`

```python
from openai import OpenAI
client = OpenAI(base_url='https://api.siliconflow.com/v1', api_key=os.getenv('SILICONFLOW_API_KEY'))
resp = client.chat.completions.create(model='deepseek-ai/DeepSeek-V3', messages=[{'role':'user','content':'Code'}])
```

### 🔹 Cohere AI (OpenAI Compatible)
* **Onde obter a chave:** [https://dashboard.cohere.com/api-keys](https://dashboard.cohere.com/api-keys)
* **Modelos de Destaque:** `command-r-plus-08-2024, command-r-08-2024`

```python
from openai import OpenAI
client = OpenAI(base_url='https://api.cohere.ai/compatibility/v1', api_key=os.getenv('COHERE_API_KEY'))
resp = client.chat.completions.create(model='command-r-plus-08-2024', messages=[{'role':'user','content':'Analise'}])
```

### 🔹 Alibaba Cloud Model Studio (DashScope)
* **Onde obter a chave:** [https://www.alibabacloud.com/help/en/model-studio](https://www.alibabacloud.com/help/en/model-studio)
* **Modelos de Destaque:** `qwen-plus, qwen-turbo, qwen2.5-coder-32b-instruct`

```python
from openai import OpenAI
client = OpenAI(base_url='https://dashscope-intl.aliyuncs.com/compatible-mode/v1', api_key=os.getenv('DASHSCOPE_API_KEY'))
resp = client.chat.completions.create(model='qwen2.5-coder-32b-instruct', messages=[{'role':'user','content':'Python'}])
```

### 🔹 Z.AI (Zhipu AI / GLM Open Platform)
* **Onde obter a chave:** [https://open.bigmodel.cn / https://z.ai](https://open.bigmodel.cn / https://z.ai)
* **Modelos de Destaque:** `glm-4-flash, glm-4-flashx`

```python
from openai import OpenAI
client = OpenAI(base_url='https://api.z.ai/api/paas/v4', api_key=os.getenv('ZAI_API_KEY'))
resp = client.chat.completions.create(model='glm-4-flash', messages=[{'role':'user','content':'Resuma'}])
```

### 🔹 Chutes.ai
* **Onde obter a chave:** [https://chutes.ai](https://chutes.ai)
* **Modelos de Destaque:** `deepseek-ai/DeepSeek-R1, meta-llama/Llama-3.3-70B-Instruct`

```python
from openai import OpenAI
client = OpenAI(base_url='https://llm.chutes.ai/v1', api_key=os.getenv('CHUTES_API_KEY'))
resp = client.chat.completions.create(model='deepseek-ai/DeepSeek-R1', messages=[{'role':'user','content':'Raciocine'}])
```

### 🔹 Novita AI
* **Onde obter a chave:** [https://novita.ai](https://novita.ai)
* **Modelos de Destaque:** `deepseek/deepseek-r1, meta-llama/llama-3.3-70b-instruct`

```python
from openai import OpenAI
client = OpenAI(base_url='https://api.novita.ai/openai', api_key=os.getenv('NOVITA_API_KEY'))
resp = client.chat.completions.create(model='deepseek/deepseek-r1', messages=[{'role':'user','content':'Explique'}])
```

### 🔹 OVHcloud AI Endpoints
* **Onde obter a chave:** [https://endpoints.ai.cloud.ovh.net](https://endpoints.ai.cloud.ovh.net)
* **Modelos de Destaque:** `mistral-7b-instruct, llama-3-8b-instruct`

```python
import httpx
# Sem chave necessária no OVH AI Endpoints públicos
resp = httpx.post('https://endpoints.ai.cloud.ovh.net/v1/chat/completions', json={'model':'mistral-7b-instruct','messages':[{'role':'user','content':'Ola'}]})
```

