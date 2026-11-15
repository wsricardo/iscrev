# Relatório de estabilidade — iScrev Notes e site

> **Data:** 15 de novembro de 2026  
> **Escopo:** estado local do repositório, site estático, PWA do iScrev Notes e XBoard publicado em `docs/xboard`.  
> **Método:** revisão dos relatórios de agosto e 14/11/2026, inspeção do worktree, comparação de arquivos, validação estática de JavaScript e conferência das listas de cache.

---

## Resumo executivo

O projeto está próximo de uma versão estável, e os dois riscos técnicos mais graves apontados no relatório de 14/11 foram endereçados no worktree atual:

1. A aplicação modular do diário passou a existir também em `src/`.
2. O Service Worker do Notes passou a pré-cachear o shell, os 18 módulos do diário, os estilos, o manifesto e ícones locais.

Porém, a publicação ainda **não deve ser considerada final** antes de consolidar as alterações no Git, regenerar os artefatos do blog e executar o teste manual de PWA em navegador limpo. A ausência desses passos pode publicar uma árvore incompleta ou manter conteúdo obsoleto indexável.

## Evidências verificadas hoje

| Verificação | Resultado | Leitura |
|---|---:|---|
| Sintaxe JavaScript | 46 arquivos verificados com `node --check`, sem erro | Não há erro sintático detectável estaticamente. |
| Paridade de módulos do diário | 18 pares `src`/`docs` com o mesmo hash SHA-256 | A divergência crítica indicada no relatório anterior foi resolvida para os módulos. |
| Cache local do Notes | 28 itens locais referenciados pelo SW, todos existentes | O pré-cache agora cobre o bootstrap e módulos do diário. |
| Cache do XBoard | Manifesto e módulos antes ausentes constam em `docs/xboard/sw.js` | O risco de falha offline por essas omissões foi reduzido. |
| Estado do Git | há alterações modificadas e 12 entradas não rastreadas | Risco operacional alto até revisão, `git add` e commit. |
| Referências ao Stripe | 64 arquivos gerados de blog/feed ainda contêm referências históricas | A fonte do post foi atualizada, mas os artefatos publicados ainda precisam ser regenerados/removidos. |

## Atualização de fechamento — validações e correções aplicadas

Após a revisão inicial, foram feitos os seguintes ajustes adicionais:

- o Service Worker do Notes foi atualizado para `v10.14`: os 28 recursos locais permanecem obrigatórios, enquanto KaTeX e Google Fonts passaram a ser opcionais. A indisponibilidade de um CDN não impede mais a instalação da PWA;
- o Service Worker do XBoard foi atualizado para `v3.0.1` e deixou de tentar pré-cachear `js/app.js`, arquivo inexistente e não carregado pela página;
- foram corrigidas as rotas de autor e categoria do blog e as três imagens quebradas do artigo em português; as fontes Pelican correspondentes também foram corrigidas;
- foram validados 102 HTMLs publicados, sem referências locais quebradas; os 36 módulos ES relativos do diário também foram resolvidos corretamente;
- 46 arquivos JavaScript do Notes e 24 do XBoard passaram em `node --check`;
- simulações do ciclo de instalação dos dois Service Workers concluíram com sucesso, inclusive com falha proposital dos três recursos externos opcionais do Notes.

Essas validações não substituem o teste interativo em navegador real, mas removem os erros estáticos e de pré-cache identificados neste worktree.

## Estado por área

### iScrev Notes

**Pronto para validação funcional.** A migração para módulos está refletida em `src/assets/js/diario/` e `docs/assets/js/diario/`; os 18 arquivos equivalentes são idênticos. `src/diario.html`, `src/assets/js/diario.js`, CSS, manifesto e Service Worker também estão presentes no worktree.

O cache `iscrev-notes-v10.13` inclui todos os módulos de `app`, `editor`, `infra`, `shared` e `ui`, além de recursos locais essenciais. Isso corrige a falha de instalação offline apontada no relatório de 14/11.

**Atenção:** os novos arquivos do diário em `src/` ainda estão não rastreados. Enquanto permanecerem assim, a paridade não está protegida por versionamento e pode se perder em uma troca de máquina, branch ou commit seletivo.

### Site institucional, SEO e suporte

As páginas de entrada foram ajustadas para separar as URLs PT e EN, e o sitemap foi atualizado com as rotas e datas de manutenção atuais. O apoio ativo está direcionado ao fluxo PIX.

Ainda há referências históricas ao Stripe em 64 arquivos estáticos do blog, feeds e índices. Isso acontece porque a edição da fonte Pelican não recompila automaticamente os HTML/JSON/XML já gerados. É um bloqueio de consistência editorial antes da publicação.

### XBoard

O Service Worker publicado já lista `manifest.json`, `admin-panel.js`, `i18n.js`, `pdf-exporter.js` e `pwa-manager.js`, resolvendo a lacuna específica registrada no relatório anterior.

Permanecem como melhorias de produto — e não bloqueios diretos desta entrega — o redimensionamento proporcional de traços, o modelo de borracha não destrutivo e um fallback de persistência quando o IndexedDB não estiver disponível.

## Ajustes finais necessários

### P0 — obrigatórios antes de publicar

1. **Revisar e versionar a sincronização de `src/`.**
   - Incluir `src/diario.html`, `src/assets/css/diario.css`, `src/assets/js/diario.js`, `src/assets/js/diario/`, `src/manifest.json` e `src/service-worker.js` no commit correto.
   - Confirmar que as mudanças não rastreadas em `src/feeds/`, `src/latest.json` e `src/pt/` são artefatos desejados, e não cópias acidentais de publicação.

2. **Regenerar o blog Pelican e seus feeds.**
   - Recriar HTML, JSON, Atom e RSS a partir de `pelican/content/`.
   - Remover saídas antigas que não forem mais geradas, especialmente a tag e as páginas que mencionam Stripe.
   - Reexecutar a busca por `Stripe` em `docs/` e `src/` para confirmar que não restaram referências públicas fora de contexto histórico deliberado.

3. **Testar a PWA em perfil limpo e offline.**
   - Abrir `diario.html` em janela privada ou perfil sem cache.
   - Instalar/atualizar a PWA, recarregar uma vez conectado e então desligar a rede.
   - Confirmar abertura, lista de entradas, edição, alternância de idioma, caneta, preview de Markdown/LaTeX e exportação.
   - Repetir no XBoard: abertura, desenho, persistência e exportação PDF.

4. **Validar o deploy de produção.**
   - Após o commit e publicação, conferir `https://www.iscrev.com/`, `/pt.html`, `/diario.html`, `/support.html`, `/apoio.html` e `/xboard/`.
   - Verificar no DevTools que o novo Service Worker está ativo e que não há resposta 404 para módulos importados, manifesto, sitemap ou assets da PWA.

### P1 — recomendados para a próxima manutenção

1. Definir uma rotina de publicação reproduzível para espelhar `src` em `docs`, em vez de depender de cópia manual.
2. Transformar a verificação de sintaxe e a comparação de arquivos críticos em uma checagem de CI.
3. Evitar que a instalação do Service Worker dependa de recursos externos opcionais: falhas de CDN ou fontes podem tornar `cache.addAll()` atômico e impedir a instalação do worker.
4. Atualizar a documentação antiga que ainda descreve o diário como monolito ES5 ou aponta arquivos que já não representam a estrutura atual.
5. Planejar o redimensionamento proporcional e a borracha por remoção geométrica no XBoard, que continuam sendo os principais itens de robustez de longo prazo.

## Checklist de liberação

- [x] Módulos do diário presentes em `src` e `docs`.
- [x] Módulos equivalentes comparados com hashes idênticos.
- [x] JavaScript atual passa na validação de sintaxe.
- [x] Lista local do cache do Notes aponta para arquivos existentes.
- [x] Cache do XBoard inclui módulos antes omitidos.
- [ ] Alterações novas revisadas e versionadas no Git.
- [ ] Blog, feeds e índices regenerados sem conteúdo de pagamento desatualizado.
- [ ] Teste real da PWA sem rede, em perfil limpo.
- [ ] Teste funcional do XBoard sem rede.
- [ ] Verificação pós-deploy em produção.

## Conclusão

O núcleo do iScrev Notes está tecnicamente mais consistente que no diagnóstico de 14/11: a duplicidade entre fonte e publicação foi corrigida no worktree e o pré-cache deixou de ignorar os módulos essenciais. O projeto entra agora em uma etapa de **estabilização operacional**, não de refatoração ampla.

O caminho seguro para a liberação é: consolidar os arquivos não rastreados, regenerar o conteúdo estático, testar a PWA offline e validar o deploy. Depois desses quatro passos, os itens restantes podem ser tratados como evolução planejada, sem bloquear a estabilidade da versão atual.
