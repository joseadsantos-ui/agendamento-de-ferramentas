# Checklist de caixas de ferramentas (Supabase)

Sem Supabase configurado o app roda em **modo local** (dados só no aparelho).

## Arquivos da pasta (todos juntos, na raiz)
`index.html`, `style.css`, `script.js`, `app.js`, `sb.js`, `supabase-config.js`, `qrcodes.html`, `supabase.sql`, `LEIA-ME.md`.
Apague `fb.js` e `firebase-config.js`, se ainda existirem.

## 1. Supabase (uma vez)
1. **Authentication › Sign In / Providers**: ligue **Allow anonymous sign-ins** e salve.
2. **Authentication › Rate Limits**: usuários anônimos de 30 para 200 e salve.
3. **Authentication › Users › Add user › Create new user**: e-mail e senha do professor, com **Auto Confirm User** marcado.
4. Abra `supabase.sql`, troque `SEU-EMAIL-DE-PROFESSOR@exemplo.com` pelo e-mail do passo 3 **em letras minúsculas**. **SQL Editor › New query**, cole tudo e **Run**. Pode rodar de novo sem erro.
5. **Project Settings › API Keys**: copie a **Publishable key** (`sb_publishable_...`). Nunca use a `secret`.
6. Em `supabase-config.js`, a `url` já está preenchida. Cole a chave em `anonKey`.

## 2. Publicar
`git add .`, `git commit -m "supabase"`, `git push`. Abra o site com **Ctrl+F5**. O selo deve mostrar **Supabase conectado**; se der erro, o texto aparece no selo.
Teste local: `npx serve .` ou Live Server (não abra com duplo clique).

## 3. Como usar
- **Aluno** (sem login): escaneia o QR da caixa (ou escolhe sala e caixa), informa nome e turma, marca ferramentas, tira foto, aceita o aviso LGPD e confirma. Mostra o comprovante ao professor.
- **Professor**: Área do professor › e-mail e senha. Abas **Painel** (quem está com cada ferramenta, em tempo real, com caixa de devolução), **Conferência** (12 caixas), **Faltando**, **Lista** (editar ferramentas, ＋↑ insere linha acima) e **Histórico**.
- **QR codes**: abra `qrcodes.html` no site publicado, informe as salas e as caixas, gere e imprima. Defina o endereço final do site antes de imprimir.

## Observações
- Fotos ficam comprimidas (640 px, máx. 3) na tabela `retiradas`. Use **Apagar devolvidas há +30 dias** no painel (LGPD).
- Plano grátis do Supabase pausa após cerca de 1 semana sem uso: restaure no painel.
- Sem internet, a retirada do aluno fica no aparelho e é reenviada quando a conexão volta. Conferências e lista exigem internet.
