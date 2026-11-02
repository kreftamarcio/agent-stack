#!/usr/bin/env bash
# ==============================================================================
# 🚀 SELETOR RÁPIDO DE CONTAS GOOGLE / CHROME PARA O ANTIGRAVITY IDE
# Permite abrir o Chrome no perfil correto e iniciar o login no Antigravity
# ==============================================================================

echo "================================================================================"
echo " 🌐 CONTAS GOOGLE / GMAIL CONFIGURADAS NO CHROME PARA O ANTIGRAVITY"
echo "================================================================================"

declare -A CONTAS=(
    ["1"]="q1digitalfreela@gmail.com|Profile 3"
    ["2"]="kreftamarcio1@gmail.com|Profile 1"
    ["3"]="mkfgemini@gmail.com|Profile 12"
    ["4"]="mkfcopilot@gmail.com|Profile 18"
    ["5"]="tacoassessoria@gmail.com|Profile 22"
    ["6"]="ferreiradedetizadora252@gmail.com|Profile 14"
    ["7"]="marifatsaptareal@gmail.com|Profile 15"
    ["8"]="devtest1960@gmail.com|Profile 2"
    ["9"]="devteste1961@gmail.com|Profile 5"
    ["10"]="devteste1962@gmail.com|Profile 10"
    ["11"]="devtest1963@gmail.com|Profile 17"
    ["12"]="devteste1964@gmail.com|Profile 16"
    ["13"]="marciokrefta1@gmail.com|Profile 4"
    ["14"]="kreftamarcio4@gmail.com|Profile 7"
    ["15"]="marciokrefta05@gmail.com|Profile 11"
    ["16"]="kreftamarcio5@gmail.com|Profile 13"
    ["17"]="marciokrefta09@gmail.com|Profile 9"
    ["18"]="marciokrefta10@gmail.com|Profile 6"
    ["19"]="marcinholindinhu@gmail.com|Profile 8"
)

for i in $(seq 1 19); do
    IFS="|" read -r email prof <<< "${CONTAS[$i]}"
    printf " [%2d] %-35s -> %s\n" "$i" "$email" "$prof"
done

echo ""
echo "💡 Dica: Para abrir o Chrome logado em uma conta específica antes do login:"
echo "   ./scripts/chrome-conta <email_ou_numero>"
echo ""
echo "👉 No Antigravity IDE:"
echo "   1. Clique no ícone de Conta no rodapé esquerdo."
echo "   2. Clique em 'Sign In with Google'."
echo "   3. Como ativamos 'select_account', o Chrome exibirá todas as contas acima na tela!"
echo "   4. Clique no e-mail desejado para autenticar."

