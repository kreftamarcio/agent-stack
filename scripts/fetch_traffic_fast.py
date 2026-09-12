#!/usr/bin/env python3
import subprocess
import json
from concurrent.futures import ThreadPoolExecutor, as_completed

def get_repos():
    cmd = ['gh', 'repo', 'list', 'sheenabrantleybfl8f-png', '--limit', '150', '--json', 'name,isPrivate']
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0:
        return json.loads(res.stdout)
    return []

def get_repo_traffic(r):
    name = r['name']
    cmd_v = ['gh', 'api', f'repos/sheenabrantleybfl8f-png/{name}/traffic/views']
    cmd_c = ['gh', 'api', f'repos/sheenabrantleybfl8f-png/{name}/traffic/clones']
    cmd_r = ['gh', 'api', f'repos/sheenabrantleybfl8f-png/{name}/traffic/popular/referrers']
    
    vr = subprocess.run(cmd_v, capture_output=True, text=True)
    cr = subprocess.run(cmd_c, capture_output=True, text=True)
    rr = subprocess.run(cmd_r, capture_output=True, text=True)
    
    v_data = json.loads(vr.stdout) if vr.returncode == 0 else {}
    c_data = json.loads(cr.stdout) if cr.returncode == 0 else {}
    r_data = json.loads(rr.stdout) if rr.returncode == 0 else []
    
    v_cnt = v_data.get('count', 0)
    u_cnt = v_data.get('uniques', 0)
    c_cnt = c_data.get('count', 0)
    cu_cnt = c_data.get('uniques', 0)
    
    return {
        'name': name,
        'views': v_cnt,
        'uniques': u_cnt,
        'clones': c_cnt,
        'clone_uniques': cu_cnt,
        'referrers': [ref.get('referrer') for ref in r_data] if isinstance(r_data, list) else [],
        'isPrivate': r.get('isPrivate', False)
    }

def main():
    repos = get_repos()
    print(f"Total de repositórios consultados: {len(repos)}")
    
    total_views = 0
    total_uniques = 0
    total_clones = 0
    total_clone_uniques = 0
    active = []
    
    with ThreadPoolExecutor(max_workers=25) as executor:
        futures = {executor.submit(get_repo_traffic, r): r for r in repos}
        for f in as_completed(futures):
            res = f.result()
            v = res['views']
            c = res['clones']
            total_views += v
            total_uniques += res['uniques']
            total_clones += c
            total_clone_uniques += res['clone_uniques']
            if v > 0 or c > 0:
                active.append(res)
                
    active.sort(key=lambda x: -(x['views'] + x['clones']))
    
    print("\n==================================================================")
    print("      AUDITORIA CONSOLIDADA DE VISUALIZAÇÕES E TRÁFEGO GITHUB     ")
    print("==================================================================")
    print(f"• Total Geral de Visualizações de Página (Views - 14 dias): {total_views}")
    print(f"• Total Geral de Visitantes Únicos: {total_uniques}")
    print(f"• Total de Clones / Downloads Git: {total_clones}")
    print(f"• Total de Cloners Únicos: {total_clone_uniques}")
    print(f"• Repositórios com Atividade Recente: {len(active)}")
    print("==================================================================\n")
    
    print("| Repositório | Views (Páginas) | Visitantes Únicos | Clones Totais | Cloners Únicos | Fontes de Referência |")
    print("|---|:---:|:---:|:---:|:---:|---|")
    for a in active:
        refs = ", ".join(a['referrers']) if a['referrers'] else "Direto / GitHub"
        print(f"| `{a['name']}` | {a['views']} | {a['uniques']} | {a['clones']} | {a['clone_uniques']} | {refs} |")

if __name__ == '__main__':
    main()
