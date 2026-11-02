#!/usr/bin/env python3
"""
Google Gemini CLI Turbo — Antigravity Suite
Suporta prompt direto, pipes stdin, seleção de modelos e streaming em tempo real.
"""
import sys
import os
import warnings
warnings.filterwarnings('ignore')
import logging
logging.getLogger().setLevel(logging.ERROR)


def main():
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        env_file = os.path.expanduser("~/.env")
        if os.path.isfile(env_file):
            for line in open(env_file):
                line = line.strip()
                if line.startswith("GEMINI_API_KEY=") or line.startswith("GOOGLE_API_KEY="):
                    api_key = line.split("=", 1)[1].strip("'\"")
                    break

    if not api_key:
        print("[-] Erro: GEMINI_API_KEY ou GOOGLE_API_KEY não configurada.", file=sys.stderr)
        sys.exit(1)

    import argparse
    from google import genai

    parser = argparse.ArgumentParser(
        description="Google Gemini CLI Turbo — Integração Oficial Antigravity",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="Exemplos:\n"
               "  gemini 'Explique closures em Python'\n"
               "  cat script.py | gemini 'Otimize este código'\n"
               "  gemini -m gemini-3.8-flash 'Crie um teste unitário para esta função'\n"
    )
    parser.add_argument("prompt", nargs="*", help="Texto do prompt ou pergunta")
    parser.add_argument("-m", "--model", default="gemini-3.8-flash", help="Modelo alvo (padrão: gemini-2.5-flash, opções: gemini-3.8-flash, gemini-1.5-pro, gemini-1.5-flash)")
    parser.add_argument("-s", "--system", default="Você é o assistente técnico oficial Google Gemini Pro / Flash no ambiente Google Antigravity. Responda em Português do Brasil com máxima densidade, código funcional e zero preâmbulo desnecessário.", help="Instrução de sistema")
    parser.add_argument("-t", "--temperature", type=float, default=0.2, help="Temperatura (padrão: 0.2)")

    args = parser.parse_args()

    stdin_content = ""
    if not sys.stdin.isatty():
        stdin_content = sys.stdin.read().strip()

    prompt_text = " ".join(args.prompt).strip()
    if stdin_content:
        if prompt_text:
            full_prompt = f"{stdin_content}\n\n[INSTRUÇÃO DO ENGENHEIRO]: {prompt_text}"
        else:
            full_prompt = stdin_content
    else:
        full_prompt = prompt_text

    if not full_prompt:
        parser.print_help()
        sys.exit(0)

    client = genai.Client(api_key=api_key)
    try:
        response = client.models.generate_content_stream(
            model=args.model,
            contents=full_prompt,
            config={"system_instruction": args.system, "temperature": args.temperature}
        )
        for chunk in response:
            if chunk.text:
                sys.stdout.write(chunk.text)
                sys.stdout.flush()
        print()
    except Exception as e:
        try:
            resp = client.models.generate_content(
                model=args.model,
                contents=full_prompt
            )
            print(resp.text)
        except Exception as e2:
            print(f"[-] Erro na chamada ao Google Gemini ({args.model}): {e2}", file=sys.stderr)
            sys.exit(1)

if __name__ == "__main__":
    main()
