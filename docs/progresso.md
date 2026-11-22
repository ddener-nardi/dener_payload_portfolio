# Estado da implementação

Etapa 1 em 6 de novembro de 2026. Parar para validação de Dener antes de implementar a próxima seção.

| Parte                               | Backend Payload                           | Interface                          |
| ----------------------------------- | ----------------------------------------- | ---------------------------------- |
| Identidade, cores, header e loading | Cadastrado                                | Implementado                       |
| Hero                                | Cadastrado e publicado                    | Implementada, aguardando validação |
| Projetos                            | Nativa, Orbit e Forma cadastrados         | Implementada, aguardando validação |
| Transição creme para verde          | Marcos do scroll cadastrados              | A implementar após Projetos        |
| Quem Eu Sou                         | Textos e fotos provisórias cadastrados    | A implementar                      |
| Abordagem                           | Texto, tecnologias e LinkedIn cadastrados | A implementar                      |
| Contato e footer                    | Textos e redes cadastrados                | A implementar                      |

Validações realizadas nesta etapa:

- Build de produção concluído com Next.js 16.4.5 e Payload 3.93.0.
- TypeScript sem erros e quatro testes unitários aprovados.
- Teste de integração confirma seis blocos persistidos, rascunho oculto ao público, bloqueio de escrita anônima, login e edição REST publicada aparecendo no HTML da home. Conteúdo original restaurado e registros temporários removidos.
- Imagens e SVGs servidos pelo Payload. URLs locais normalizadas para funcionar por localhost e 127.0.0.1.
- Preview conferido em 375, 768, 1280 e 1440 px, sem overflow horizontal. Menu móvel abre, Escape fecha e devolve o foco. Navegação por âncora executa cobertura GSAP, atualiza o hash e foca a seção.
- Three.js ativo no desktop, como iluminação atrás do retrato. Fallback CSS e preferência de movimento reduzido implementados; a preferência de sistema não foi emulada no teste visual.
- Admin compilado abre a criação do primeiro usuário. Não existe senha padrão; o próprio Dener define o acesso em /admin.

Capturas: [desktop](qa/hero-desktop.jpg) e [mobile](qa/hero-mobile.jpg).

Limites desta etapa: transições entre seções diferentes só poderão ser verificadas quando seus destinos forem implementados. Até lá, os controles de seções futuras ficam identificados como indisponíveis. Formulário de contato, envio de e-mail, hospedagem e publicação não fazem parte da hero. Há alertas transitivos baixos/moderados registrados no README; nenhum alerta alto/crítico após as correções.

O servidor de produção local usa `npm start`. Para retomar edição com recarga automática, parar esse servidor e usar `npm run dev`; ambos usam a porta 3000 e não devem rodar simultaneamente.

## Refinamento da entrada da hero

A entrada agora usa uma única timeline GSAP em três etapas sem sobreposição: nome, retrato e textos de apoio.

1. Dener Nardi aparece por caracteres com SplitText, stagger, deslocamento leve e blur de 14 px até ficar nítido.
2. Depois, o retrato desce de um deslocamento de −10% até a posição final, com fade.
3. Só então os textos de apoio, o CTA e as indicações inferiores aparecem com blur suave de 6 px, deslocamento curto e stagger.

O nome aguarda o carregamento da fonte e preserva o espaçamento editorial. Ao terminar, o SplitText restaura o H1 original. Os elementos das etapas seguintes ficam preparados e ocultos durante o loading; a preferência por movimento reduzido mantém a apresentação estática. Duração e stagger usam os controles existentes em Identidade e navegação → Animações GSAP e Three.js.

Verificação: build e TypeScript aprovados; leitura de estilos no navegador confirmou retrato e textos ocultos na etapa do nome, todas as letras visíveis no início do retrato e retrato com opacidade 1 antes dos textos.


## Vitrine de projetos

A segunda seção lê os projetos publicados na ordem configurada em Páginas → Home → Projetos selecionados. Índices e miniaturas selecionam o mesmo slide; as setas, Home e End também funcionam nos dois seletores. Título e capa entram com GSAP SplitText e um shader Three.js de água turva. Sem WebGL, a capa usa um recorte suave; com movimento reduzido, a troca é direta. O destino de “Ver todos os projetos” ainda deve ser definido no Payload.
