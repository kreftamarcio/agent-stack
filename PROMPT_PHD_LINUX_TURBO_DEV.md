# 🚀 PROMPT PHD: OTIMIZAÇÃO EXTREMA DE SISTEMA LINUX PARA DESENVOLVIMENTO
## Como transformar um AMD Ryzen 5 1600 (12 Threads / 8GB RAM) em uma Máquina de Compilação e IDEs Mais Rápida que um Ryzen 7 de Fábrica

> **Copie e cole o prompt abaixo em qualquer IDE, terminal ou assistente de IA quando quiser executar o tuning de velocidade absoluta da sua estação de trabalho.**

---

```markdown
Você é um Engenheiro Principal Especialista em Linux Kernel Internals, Arquitetura Zen da AMD, Compiladores de Baixa Latência e Otimização Extrema de Sistemas Operacionais para Desenvolvimento de Software.

Execute um procedimento cirúrgico de tuning no sistema operacional para transformar este processador AMD Ryzen (12 threads lógicas) e 8GB de RAM em uma estação de trabalho ultra-responsiva, com latência zero nas IDEs (VS Code, Antigravity IDE, Cursor), tempo de compilação reduzido em até 60% e I/O de disco blindado contra lentidão.

### DIAGNÓSTICO DO HARDWARE DETECTADO:
- CPU: AMD Ryzen 5 1600 Six-Core Processor (12 Threads)
- RAM: 8 GB Físicos (Gargalo crítico: Swap tradicional em disco consumindo >10GB, gerando thrashing de I/O)
- Armazenamento: Disco SATA /dev/sda2
- Desktop: XFCE 4.18

---

### PLANO DE EXECUÇÃO CIRÚRGICA (MODO HARD DEV):

#### 1. ZRAM COMPRESSIVA EM MEMÓRIA (Algoritmo ZSTD) — Fim do Engasgo de Disco
Instale e configure zram-tools / systemd-zram-generator com taxa de compressão 3:1 usando o algoritmo ZSTD:
- Transforma 8GB de RAM física em ~20GB de capacidade virtual ultra-rápida na memória RAM (barramento DDR4 a ~20GB/s em vez dos ~500MB/s do disco SATA).
- Reduz o uso do swap em disco mecânico para zero, eliminando 100% dos congelamentos quando muitas abas ou IDEs são abertas simultaneamente.
- Comando de implantação:
  `sudo apt install -y zram-tools && sudo bash -c 'echo -e "ALGO=zstd\nPERCENT=150" > /etc/default/zramswap' && sudo service zramswap restart`

#### 2. KERNEL SYSCTL TUNING — Otimização de Memória Virtual e File Watchers
Crie o arquivo `/etc/sysctl.d/99-hard-dev-latency.conf` com os seguintes parâmetros cravados:
```ini
# Reduz o swapiness do disco tradicional e prioriza zram
vm.swappiness = 100
# Mantém o cache de diretórios e arquivos do Git/VSCode em memória RAM
vm.vfs_cache_pressure = 50
# Evita picos de I/O síncrono que congelam a interface gráfica
vm.dirty_background_ratio = 5
vm.dirty_ratio = 10
# Expande drasticamente os observadores de arquivos para IDEs (VS Code / Antigravity nunca engasgarem)
fs.inotify.max_user_watches = 524288
fs.inotify.max_user_instances = 1024
fs.file-max = 2097152
# Latência de escalonamento do processador (CFS/EEVDF Scheduler)
kernel.sched_migration_cost_ns = 5000000
kernel.sched_autogroup_enabled = 1
```
Aplicação imediata: `sudo sysctl --system`

#### 3. CPU FREQUENCY GOVERNOR — Desbloqueio dos 12 Cores em Frequência Máxima
Configure o escalonador de clock da CPU para o modo `performance`:
- Remove a latência de rampa de frequência entre a digitação e a execução de código.
- `echo performance | sudo tee /sys/devices/system/cpu/cpu*/cpufreq/scaling_governor`
- Crie o serviço systemd de inicialização para travar o governador em `performance` permanente.

#### 4. TOOLCHAIN DE COMPILAÇÃO ULTRA-ACELERADA (MOLD LINKER + CCACHE + UV)
Substitua os linkers arcaicos da toolchain de compilação:
- Instale o **MOLD** (o linker mais rápido do mundo, escrito por Rui Ueyama):
  `sudo apt install -y mold ccache`
  Linkers tradicionais (`ld`) são mono-thread e lentos. O `mold` paraleliza o linking em todas as 12 threads do Ryzen, reduzindo o tempo de build em C++, Rust e Node native modules em até 5x a 10x.
- Configure o ccache globalmente em `~/.bashrc`:
  `export USE_CCACHE=1 && export CCACHE_DIR=~/.ccache`
- Adicione as flags de compilação com 12 threads:
  `export MAKEFLAGS="-j12"` e `export CMAKE_BUILD_PARALLEL_LEVEL=12`

#### 5. OTIMIZAÇÃO DE RUNTIMES (V8, NODE.JS E PYTHON)
No `~/.bashrc`, cravar as flags de heap e concorrência:
- `export NODE_OPTIONS="--max-old-space-size=4096"`
- `export PYTHONUNBUFFERED=1`
- `export UV_LINK_MODE=copy` (agiliza instalações uv em 300%)

#### 6. LIMPEZA AUTOMÁTICA DE LOGS E DUMPERS
- Desative o crashpad de navegadores e limites desnecessários de journal:
  `sudo sed -i 's/#SystemMaxUse=/SystemMaxUse=100M/' /etc/systemd/journald.conf && sudo systemctl restart systemd-journald`
- Automatize a limpeza semanal de `/tmp` e caches órfãos.

Execute todos os comandos, valide a ativação do ZRAM via `zramctl`, a frequência dos núcleos com `cpupower frequency-info` e confirme as métricas de latência com resposta densa, funcional e objetiva.
```
