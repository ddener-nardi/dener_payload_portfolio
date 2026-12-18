# Deploy do portfólio na Hostinger VPS com Coolify

O projeto usa Next.js App Router 16.4.5, Payload CMS 3.93.0, PostgreSQL, npm e package-lock.json v3. A faixa Node definida no package.json é >=24.22.1 <25. A imagem oficial node:24-alpine mantém essa versão. O Dockerfile constrói o aplicativo em estágios separados e executa apenas o output standalone como usuário nextjs (UID/GID 1001).

## 1. Crie os recursos no Coolify

1. Configure o Coolify na VPS da Hostinger e crie um projeto.
2. Adicione um PostgreSQL 17, a mesma versão usada no compose local. Mantenha o banco na rede privada do Coolify, com volume persistente e backups.
3. Crie uma aplicação a partir do repositório Git, selecione o branch que contém as alterações e escolha **Dockerfile** como build pack.
4. Use a raiz do repositório como Base Directory e Dockerfile como caminho do arquivo. Defina a porta exposta como **3000**. O proxy do Coolify faz a terminação HTTPS.
5. Defina o domínio público definitivo do portfólio.
6. Configure as variáveis e o armazenamento persistente abaixo antes do primeiro deploy.

## 2. Variáveis de ambiente

Configure o mesmo domínio público na compilação e no container. NEXT_PUBLIC_SERVER_URL é incorporada ao JavaScript e aos metadados estáticos, de modo que uma mudança de domínio exige novo build.

| Variável                 | Exemplo sem segredos                                       | Build | Runtime  | Observação                                                                                                  |
| ------------------------ | ---------------------------------------------------------- | ----- | -------- | ----------------------------------------------------------------------------------------------------------- |
| NEXT_PUBLIC_SERVER_URL   | https://portfolio.seudominio.com.br                        | Sim   | Sim      | Somente a origem pública, sem caminho, query ou barra adicional necessária                                  |
| DATABASE_URL             | postgresql://usuario:SENHA@postgres-interno:5432/portfolio | Não   | Sim      | Use a URL interna gerada pelo recurso PostgreSQL do Coolify. Codifique caracteres especiais da senha na URL |
| PAYLOAD_SECRET           | segredo aleatório forte                                    | Não   | Sim      | Gere pelo menos 32 bytes aleatórios e mantenha o mesmo valor entre deploys                                  |
| PORTFOLIO_SEED_ON_START  | 1                                                          | Não   | Opcional | Ative somente no primeiro deploy de um banco vazio para popular o portfólio. O padrão é 0                   |
| PORTFOLIO_RUN_MIGRATIONS | 1                                                          | Não   | Opcional | Padrão 1 na imagem, habilita migrações no startup                                                           |
| BLOB_READ_WRITE_TOKEN    | token do Blob                                              | Não   | Opcional | Deixe ausente para usar mídia local. Só use se decidir manter o Vercel Blob público existente               |

No painel de variáveis do Coolify, marque DATABASE_URL e PAYLOAD_SECRET exclusivamente como Runtime. O Dockerfile usa credenciais fictícias no comando de build, sem acesso ao banco real. Não coloque o segredo do Payload nem a senha do banco em variáveis de Build Time.

A imagem fornece NODE_ENV=production, HOSTNAME=0.0.0.0, PORT=3000, PORTFOLIO_DOCKER_RUNTIME=1 e os limites de memória do Node. Não é necessário cadastrá-las manualmente.

Referência para os escopos de variáveis de ambiente. [Coolify](https://coolify.io/docs/applications/configuration/environment-variables)

## 3. Mídia e volumes

A coleção Media do Payload usa a pasta media/ relativa ao diretório de execução. O WORKDIR do Dockerfile é /app, portanto o destino dentro do container é **/app/media**.

Em Configuration > Persistent Storage > Add > Volume Mount do aplicativo, crie um volume com Destination Path /app/media. Se preferir bind mount, garanta que a origem no host possa ser escrita pelo UID/GID 1001. O container roda como nextjs não-root. O diretório /app/.next/cache é gravável e pode ser recriado em cada implantação.

Por padrão o armazenamento fica local quando BLOB_READ_WRITE_TOKEN não é fornecido. O plugin Vercel Blob permanece disponível se você optar por continuar usando o armazenamento remoto. A presença do token ativa esse plugin.

Se o banco da Vercel/Neon existente for transferido para o Coolify, faça backup e preserve os registros e arquivos de mídia. Uma restauração de banco isolada não copia arquivos do Blob ou de media/. Mantenha temporariamente o Blob se ele continuar sendo a origem dos arquivos ou migre as mídias e URLs do Payload antes de desativá-lo. Para um banco novo, o seed prepara os arquivos base e mantém a coleção local persistida.

Volume persistente não substitui backup. Configure backups independentes do PostgreSQL e da pasta de mídia. [Armazenamento persistente no Coolify](https://coolify.io/docs/applications/configuration/persistent-storage)

## 4. Migrações e primeiro acesso

O adaptador é @payloadcms/db-postgres, baseado em Drizzle e node-postgres. O schema inicial está versionado em src/migrations. O push automático de schema fica desativado no container de produção.

O Dockerfile habilita PORTFOLIO_RUN_MIGRATIONS=1. O Payload executa as migrações pendentes ao ser inicializado pelo hook de instrumentação do Next.js, antes de o servidor anunciar que está pronto. O build não executa migrações ou seed contra o banco de produção.

Para o primeiro deploy com banco novo:

- Configure PORTFOLIO_SEED_ON_START=1 como Runtime.
- A aplicação inicializa o schema e cadastra o conteúdo inicial usando as imagens seed-assets incluídas no standalone. O seed roda somente quando não há páginas cadastradas. Ele não cria um administrador com senha padrão.
- Acesse /admin no domínio público para criar o administrador do Payload.
- Depois de confirmar o conteúdo, deixe PORTFOLIO_SEED_ON_START=0 nas próximas implantações.

Para migrar conteúdo existente, restaure o banco e os arquivos antes de iniciar a aplicação. Mantenha PORTFOLIO_SEED_ON_START=0. Antes de alterações que afetam o schema, gere e versione as novas migrações e faça backup. Execute uma única instância responsável por migrar quando houver múltiplas réplicas ou deploys simultâneos. A opção PORTFOLIO_RUN_MIGRATIONS=0 permite desabilitar a execução automática quando a migração já é controlada por um job dedicado com o código-fonte e npm run db:migrate.

[Documentação de migrações do Payload](https://payloadcms.com/docs/database/migrations)

## 5. Saúde da aplicação e memória

Configure o Health Check do Coolify em /api/health, porta 3000. O endpoint retorna 200 quando o banco está acessível e a Home publicada existe, ou 503 enquanto está indisponível. A imagem também possui um HEALTHCHECK com período de inicialização de 120 segundos.

Na VPS de 4 GB, o builder limita o heap JavaScript a 2.048 MB e utiliza dois workers do Next.js, enquanto o runtime limita o heap a 1.024 MB, o pool PostgreSQL a três conexões e o Sharp a uma thread de processamento. O limite de heap não limita toda a memória consumida pelo processo, pois Turbopack, bibliotecas nativas, PostgreSQL, proxy e o próprio Coolify usam memória adicional.

Evite builds simultâneos, acompanhe memória durante a primeira implantação e mantenha espaço em disco para as camadas Docker. Se o servidor ainda apresentar OOM, a alternativa mais previsível é construir a imagem em uma máquina/CI com mais RAM e implantar a imagem pronta no Coolify. Uma área de swap pode ajudar em picos, dependendo da configuração da VPS.

## 6. Validação após publicar

Depois do healthcheck passar, visite a Home, /projetos, /blog, /robots.txt, /sitemap.xml e /admin. Verifique se a URL canônica e a imagem Open Graph usam o domínio novo. Faça um upload de teste pelo CMS e confirme que o arquivo continua acessível depois de um redeploy.

No Google Search Console, verifique a propriedade do domínio novo e envie o sitemap.xml. Se o endereço anterior permanecer público, planeje redirecionamentos permanentes para as URLs equivalentes no novo domínio, garantindo que os backlinks e buscas existentes levem ao novo site.

## 7. Validação realizada

A imagem foi construída em Docker Linux com Node 24.24.0 e npm ci, sem acesso a um banco de dados no build. O lockfile foi atualizado para corrigir a resolução de dependências opcionais no Linux. O build standalone passou com dois workers, incluindo a verificação de TypeScript.

O teste isolado foi executado com PostgreSQL 17 vazio e o aplicativo limitado a 1.500 MB de RAM. As migrações, o seed inicial, as rotas públicas, o Admin, o sitemap, a otimização Next Image e o healthcheck foram verificados. Ao recriar o container com seed desativado, o arquivo de retrato manteve o mesmo hash no volume de mídia. O usuário final foi nextjs, UID/GID 1001. A imagem não continha os arquivos .env locais. A inspeção do Docker reportou cerca de 114 MB para a imagem.

Em uma amostra após as verificações, o aplicativo consumia aproximadamente 162 MiB e o PostgreSQL 71 MiB. Essa foi uma medição local em repouso, com dados de teste. O pico de compilação e o comportamento na VPS em carga ainda devem ser acompanhados.

Também foram verificados os 11 endereços do sitemap, com status 200, títulos, descrições, canônicos, Open Graph e dados estruturados. Os caminhos inexistentes respondem HTTP 404. Todos os canônicos e URLs de compartilhamento apontaram para o domínio de teste informado no build, sem dependência do endereço anterior da Vercel.
