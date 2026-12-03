# BRASA — direção e referência

## Referência inspecionada

Exportação estática CRAV em ../crav-burger-main. Foram inventariados HTML, 20 chunks JS/CSS, fontes e imagens e inspecionadas no navegador as páginas home, menu, spices e contact, além do menu expandido e rolagem. Não é o código-fonte original. site-adapter.js intercepta links para navegação completa e identifica o formulário como simulação. O carrinho original é visual.

Evidências nos bundles: Next/Turbopack, React, GSAP, ScrollTrigger, MorphSVG, MotionPath, InertiaPlugin e Lenis. Fontes Modak e Mouse Memoirs. Não foi encontrado SplitText nomeado nos chunks. Breakpoint principal de 1025px; outras media queries em 40, 64, 80 e 96rem. Staggers de aproximadamente .02–.06s, transições .18–.9s, sequências mais longas de 1–2.5s, scrubs .5–1. O site combina títulos altos, recortes de produtos sobrepostos, menu colorido, ondulações SVG, tipografia animada e seções de scroll. Parte dos produtos PNG pesa 6–8 MB. Nenhum bundle, slogan ou arquivo gráfico da referência será transportado.

## Contrato visual

Autoridade: criar identidade original a partir do briefing; o usuário proibiu imagens de IA para inspiração. Não existe comp gerado nem promessa de cópia 1:1.

Marca provisória BRASA, com apresentação final e sem avisos de demonstração, conforme correção do usuário. Dados comerciais desconhecidos ficam opcionais na configuração. Nada de histórias, fornecedores, premiações, avaliações ou endereços inventados.

Conceito: cartaz de lanchonete de bairro com escala de festival, recorte gastronômico central, lettering gordo, contraste quente e linguagem direta em português. Hero integral vermelho com duas linhas oversized e burger sobreposto; CTA sempre visível. Seguem manifesto editorial creme, ingredientes em bordô, cardápio em amarelo, delivery gráfico e footer com wordmark monumental. Cada seção tem sua composição.

Paleta: vermelho #e73525 (impacto), amarelo #ffdc74 (apetite/ação), creme #fff3db (leitura), bordô #471c24 (contraste). A paleta de múltiplas cores é intencional e solicitada. Tipografia: Chango nos títulos e DM Sans no texto; fontes locais OFL via next/font. Raio: ações pill, fotos e superfícies editoriais 0, drawers 0. Ícones SVG autorais, sem emojis. Fotografia licenciada separada da referência.

Motion: GSAP principal, um ticker para Lenis, animação de letras com SplitText, reveal orgânico MorphSVG entre rotas, ingredientes com MotionPath/ScrollTrigger; inércia em adesivo arrastável. Motion apenas para feedback de adicionar ao pedido. Reduced motion mantém conteúdo visível e navegação imediata. Mobile sem pin; desktop com sequência delimitada. Nenhum Three.js no bundle por não agregar benefício à composição.

## Páginas e conclusão

Home: produto → personalidade → ingredientes → escolha → pedido. Cardápio: categorias, busca, detalhes, adicionais, notas, carrinho persistente e WhatsApp. Ingredientes: camadas e narrativa do sabor, sem alegações de origem. Sobre: manifesto de marca sem história factual inventada. Contato: canais configuráveis, retirada/delivery, formulário que prepara mensagem. Privacidade e termos descrevem o funcionamento efetivo.

Verificar desktop 1440 e 1920, ultrawide 2560, notebook 1280, tablet 768, iPhone 390, Android 412 e menor tela 360. Rotas diretas, back/forward, filtros sem resultado, adicionais, quantidades, restauração do carrinho, WhatsApp condicionado a configuração válida, teclado, foco e reduced motion. Executar lint, strict typecheck, build, Playwright, axe e Lighthouse local sem alegar métricas de campo. Salvar capturas e limitações.
