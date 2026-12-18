# Dener Payload Portfolio

Next.js App Router + React + Payload CMS 3 + PostgreSQL + Tailwind 4 + Tailwind Variants + GSAP + Three.js.

## Etapa atual

**Portfólio e blog.** A Home possui hero editorial, carrossel de projetos, atlas pessoal, transição verde, abordagem e contato. As rotas de estudos de caso e os artigos do blog têm metadados próprios, dados estruturados, sitemap e robots.txt. O conteúdo da Home e a coleção Projetos são editáveis no Payload. O blog está definido em src/lib/blog.ts.

## Desenvolvimento

1. Instalar dependências com `npm ci` (Node compatível com Payload 3.93).
2. Rodar `node scripts/setup-env.mjs` para gerar segredos locais sem sobrescrever `.env`.
3. Com Docker Desktop ativo, executar `npm run db:up`.
4. Rodar `npm run generate:types` e `npm run generate:importmap`.
5. Rodar `npm run seed`. O seed é idempotente e preserva edições existentes.
6. Rodar `npm run dev` e abrir http://localhost:3000.
7. Abrir http://localhost:3000/admin e criar o primeiro administrador. Não há senha padrão.

O PostgreSQL fica em 127.0.0.1:5437 com volume exclusivo deste compose. O banco e o diretório `media/` precisam de backup em produção. `npm run db:down` apenas para o serviço, preservando o volume. As credenciais locais são aleatórias e ficam em `.env`, ignorado pelo Git.

## Onde editar

- **Páginas → Portfólio Dener Nardi:** textos, CTAs, fotos, SEO, ordem das seis seções. Publicar para aparecer no site.
- **Identidade e navegação:** logos, cores, header, loading, duração de entrada, transições e luz Three.js.
- **Mídias:** uploads, texto alternativo e recortes.
- **Projetos:** Nativa, Orbit, Forma e Van Gogh Gallery, estudos conceituais com páginas próprias. A descrição editorial dos estudos está em src/lib/project-editorial.ts.
- **Blog:** artigos em src/lib/blog.ts, com links internos para estudos de caso.

Os componentes consultam a Local API do Payload no servidor, respeitando acesso público e publicação. Os dados de identidade, projetos e blocos da Home vêm do CMS. Os artigos e textos editoriais dos estudos de caso são versionados no código. Fontes web são recursos de build em `public/fonts`; as fotos e logos são importadas pelo seed para a biblioteca de mídias e servidas pelo Payload.

## Estrutura

`src/cms` contém coleções, blocos e configurações. `src/components/sections` contém o registro das seções implementadas. `src/components/motion` coordena loading, navegação GSAP e ambiente Three.js. `src/lib/types.ts` é seguro para o cliente; `src/lib/content.ts` acessa o CMS apenas no servidor.

O GSAP utiliza contextos com cleanup e cancelamento das transições. A luz Three.js fica atrás da composição, usa DPR limitado e suspende renderização fora de vista. Sem WebGL, o fundo CSS mantém a apresentação. Movimento reduzido desativa animações e iluminação contínua. O loading aguarda fontes, retrato e marca; um botão de continuação aparece se o carregamento demorar.

Para habilitar uma seção depois de validada, implementar seu componente e registrá-la em `SectionRenderer`. Os links do header detectam as âncoras implementadas. A transição por clique está pronta para destinos reais e faz cobertura, mudança de posição, revelação e foco no destino; a tomada orgânica de scroll será uma implementação separada na etapa correspondente.

## Validação

`npm run typecheck`, `npm test`, `npm run build`.

Com o servidor ativo, `node --import tsx --env-file=.env scripts/verify-cms.ts` verifica publicação, bloqueio de escrita anônima, autenticação, edição REST refletida no site e serviço de mídia. Ele cria registros temporários próprios, restaura o conteúdo e remove os registros de teste ao terminar.

Auditoria inicial: Sharp atualizado e DOMPurify fixado em 3.4.17 por override. Não restaram alertas altos ou críticos; há 11 alertas transitivos baixos/moderados em dependências do Payload/Drizzle. Não executar `npm audit fix --force`: a sugestão atual regride o adapter do Payload para uma versão incompatível. Reavaliar atualizações dessas dependências antes da publicação.

Referência visual e especificação: `docs/guia-de-implementacao.md` e `docs/referencias/`. As medidas móveis são adaptações da referência desktop, pendentes de validação visual. O guia original menciona caminhos da pasta de design; neste projeto as imagens de importação ficam em `seed-assets` e as fontes em `public/fonts`.

## Deploy na Hostinger VPS com Coolify

O Dockerfile usa Node 24 Alpine, npm e o build standalone do Next.js. O guia de produção inclui configuração do PostgreSQL, volume persistente, variáveis de ambiente, migrações, seed inicial, healthcheck e cuidados para uma VPS de 4 GB de RAM.

[Guia de deploy no Coolify](docs/deploy-coolify.md)

## Primeiro deploy na Vercel

O projeto usa o preset **Next.js**, runtime **Node.js 24.x** (mínimo 24.22.1), instalação com `npm ci` e build com `npm run build`. O Admin do Payload está em `/admin` na mesma aplicação. O build já usa `withPayload` e a pasta de saída padrão do Next.js.

### 1. Criar os recursos

- Crie um projeto no Neon com um banco vazio. Em **Connect**, copie a URL com **Connection pooling** ligado e também a URL direta. Mantenha os parâmetros TLS fornecidos pelo Neon. Escolha regiões próximas para Neon e Vercel.
- Crie um armazenamento **Vercel Blob público** para as imagens do portfólio. Ao vinculá-lo ao projeto da Vercel, o painel pode inserir o token automaticamente. A coleção `media` serve os arquivos pela rota do Payload e usa uploads diretos a partir do Admin.
- O plano Hobby é destinado a uso pessoal e não comercial. Consulte a [página do plano](https://vercel.com/docs/plans/hobby) e os [limites do Blob](https://vercel.com/docs/vercel-blob/usage-and-pricing) antes de publicar.

### 2. Preparar o schema e o conteúdo

A migração inicial em `src/migrations` cria as tabelas e inclui os campos do adaptador de mídia. Execute as migrações uma vez com a **URL direta** do Neon. A URL com `-pooler` é para a aplicação na Vercel. O push automático de schema é usado no desenvolvimento com PostgreSQL local.

Para iniciar com o conteúdo versionado do projeto, abra um PowerShell separado usando Node.js 24 e rode na raiz do repositório. O script de seed usa o arquivo `.env` local como fallback, e as variáveis da sessão abaixo têm precedência. Use o token real do Blob para que os uploads feitos pelo seed já fiquem no armazenamento remoto.

```powershell
$env:DATABASE_URL = Read-Host 'URL direta do Neon, sem -pooler' -MaskInput
$env:PAYLOAD_SECRET = Read-Host 'Mesmo segredo que será configurado na Vercel' -MaskInput
$env:BLOB_READ_WRITE_TOKEN = Read-Host 'Token do Blob público' -MaskInput
$env:NEXT_PUBLIC_SERVER_URL = 'https://seu-portfolio.vercel.app'
$env:NODE_ENV = 'production'
npm run db:migrate
# Após confirmar o sucesso da migração:
npm run db:migrate:status
npm run seed
```

O seed cria a Home, as configurações, os projetos e as imagens padrão nos serviços selecionados. Confira os códigos de saída e feche esse PowerShell ao terminar. O seed não copia alterações feitas pelo Admin local. Para preservar essas alterações, faça backup do PostgreSQL e de `media/` e teste a transferência em um banco separado. O dump leva os registros de mídia, e os arquivos e miniaturas precisam ser transferidos também. A migração inicial só deve ser aplicada em banco vazio. Se optar por restaurar um dump completo, faça a reconciliação do schema e do histórico de migrações na cópia antes de apontar o deploy para ela. Veja o [guia de importação do Neon](https://neon.com/docs/import/migrate-from-postgres).

### 3. Configurar e subir na Vercel

Conecte o repositório Git ou vincule a pasta local com o Vercel CLI. Configure estas variáveis no ambiente **Production** antes do primeiro deploy. Em um envio pelo CLI, o arquivo .vercelignore exclui o .env e as mídias locais do pacote enviado à Vercel.

| Variável                 | Valor                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`           | URL **pooled** do Neon, cujo host contém `-pooler`.                                                                                                                       |
| `PAYLOAD_SECRET`         | Segredo exclusivo de produção, igual ao usado no bootstrap. Gere com `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`.                     |
| `BLOB_READ_WRITE_TOKEN`  | Token do armazenamento Blob público. Verifique o ambiente atribuído pela integração.                                                                                      |
| `NEXT_PUBLIC_SERVER_URL` | Origem HTTPS do site que também serve o Admin, como `https://seu-portfolio.vercel.app` ou o domínio próprio. Use a origem sem caminho e faça um novo deploy ao alterá-la. |

`POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB` são do Docker Compose local. Preview, se habilitado, deve usar os mesmos nomes com banco, armazenamento, segredo e origem próprios. O Admin usa os controles de origem do Payload. A rota relativa `/api/media/file/…` permite ao `next/image` otimizar imagens do site sem `images.remotePatterns`. Se no futuro forem usadas URLs absolutas do Blob, configure somente o host específico do armazenamento.

Faça o deploy e confira a Home, `/admin`, um upload de teste e suas miniaturas. Crie o primeiro administrador do ambiente, se estiver usando o seed inicial. Nas atualizações de schema, gere e revise uma nova migração, teste em uma branch do Neon e aplique no banco de destino antes de publicar código que a exige. `npm run build` é só a compilação.

## Referências técnicas

- https://payloadcms.com/docs/getting-started/installation
- https://payloadcms.com/docs/database/postgres
- https://tailwindcss.com/docs/installation/using-postcss
- https://www.tailwind-variants.org/docs/introduction
- https://gsap.com/resources/React/
