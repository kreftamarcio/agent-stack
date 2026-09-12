#!/usr/bin/env python3
import subprocess
import json

def get_repos():
    cmd = ['gh', 'repo', 'list', 'sheenabrantleybfl8f-png', '--limit', '100', '--json', 'name,isPrivate,description']
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0:
        return json.loads(res.stdout)
    return []

def get_traffic(repo_name):
    cmd_v = ['gh', 'api', f'repos/sheenabrantleybfl8f-png/{repo_name}/traffic/views']
    cmd_c = ['gh', 'api', f'repos/sheenabrantleybfl8f-png/{repo_name}/traffic/clones']
    cmd_r = ['gh', 'api', f'repos/sheenabrantleybfl8f-png/{repo_name}/traffic/popular/referrers']
    
    vr = subprocess.run(cmd_v, capture_output=True, text=True)
    cr = subprocess.run(cmd_c, capture_output=True, text=True)
    rr = subprocess.run(cmd_r, capture_output=True, text=True)
    
    v_data = json.loads(vr.stdout) if vr.returncode == 0 else {}
    c_data = json.loads(cr.stdout) if cr.returncode == 0 else {}
    r_data = json.loads(rr.stdout) if rr.returncode == 0 else []
    
    return v_data, c_data, r_data

def main():
    repos = get_repos()
    print(f"Total de repositórios analisados: {len(repos)}")
    
    total_views = 0
    total_uniques = 0
    total_clones = 0
    total_clone_uniques = 0
    active = []
    
    for r in repos:
        name = r['name']
        v_data, c_data, r_data = get_traffic(name)
        
        v_cnt = v_data.get('count', 0)
        u_cnt = v_data.get('uniques', 0)
        c_cnt = c_data.get('count', 0)
        cu_cnt = c_data.get('uniques', 0)
        
        total_views += v_cnt
        total_uniques += u_cnt
        total_clones += c_cnt
        total_clone_uniques += cu_cnt
        
        if v_cnt > 0 or c_cnt > 0:
            active.append({
                'name': name,
                'views': v_cnt,
                'uniques': u_cnt,
                'clones': c_cnt,
                'clone_uniques': cu_cnt,
                'referrers': [ref.get('referrer') for ref in r_data] if isinstance(r_data, list) else [],
                'isPrivate': r.get('isPrivate', False)
            })
            
    active.sort(key=lambda x: -(x['views'] + x['clones']))
    
    print("\n==================================================================")
    print("      AUDITORIA CONSOLIDADA DE VISUALIZAÇÕES E TRÁFEGO GITHUB     ")
    print("==================================================================")
    print(f"• Total Geral de Visualizações (Views nos últimos 14 dias): {total_views}")
    print(f"• Total Geral de Visitantes Únicos: {total_uniques}")
    print(f"• Total de Clones / Downloads Git: {total_clones}")
    print(f"• Total de Cloners Únicos: {total_clone_uniques}")
    print(f"• Repositórios com Atividade: {len(active)}")
    print("==================================================================\n")
    
    print("| Repositório | Views | Visitantes Únicos | Clones Totais | Cloners Únicos | Fontes de Referência |")
    print("|---|:---:|:---:|:---:|:---:|---|")
    for a in active:
        refs = ", ".join(a['referrers']) if a['referrers'] else "Direto / GitHub"
        print(f"| `{a['name']}` | {a['views']} | {a['uniques']} | {a['clones']} | {a['clone_uniques']} | {refs} |")

if __name__ == '__main__':
    main()
