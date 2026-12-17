
"use strict";

/* ==========================================
   UMBRELLA GAMES
   JavaScript - Eventos e Interatividade
========================================== */

/* ==========================================
   1. ELEMENTOS DO HTML
========================================== */

const produtos = Array.from(
    document.querySelectorAll(".card-produto")
);

const listaCarrinho = document.querySelector("#listaCarrinho");
const contadorCarrinho = document.querySelector("#contadorCarrinho");
const mensagemCarrinho = document.querySelector("#mensagemCarrinho");
const totalCarrinho = document.querySelector("#totalCarrinho");

const campoBusca = document.querySelector("#buscaProduto");
const filtroPlataforma = document.querySelector("#filtroPlataforma");
const filtroCategoria = document.querySelector("#filtroCategoria");

const formulario = document.querySelector("#formCheckout");

const quantidadeProduto = document.querySelector("#quantidadeProduto");
const btnAumentar = document.querySelector("#btnAumentar");
const btnDiminuir = document.querySelector("#btnDiminuir");

const mensagemBusca = document.querySelector("#mensagemBusca");

/* ==========================================
   2. VARIÁVEIS
========================================== */

/**
 * @typedef {{
 * nome: string,
 * preco: number,
 * quantidade: number
 * }} ItemCarrinho
 */

/** @type {ItemCarrinho[]} */
let carrinho = [];

let produtoSelecionado = 0;

/* ==========================================
   3. FUNÇÕES AUXILIARES
========================================== */

/**
 * Formata valores em reais.
 * @param {number} valor
 * @returns {string}
 */
function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

/**
 * Obtém o preço do produto.
 * @param {HTMLElement} produto
 * @returns {number}
 */
function obterPreco(produto) {
    const elemento = produto.querySelector(".produto-preco");
    const texto = elemento?.textContent || "0";

    return Number(
        texto.replace(/[^\d,]/g, "").replace(",", ".")
    ) || 0;
}

/**
 * Obtém o nome do produto.
 * @param {HTMLElement} produto
 * @returns {string}
 */
function obterNome(produto) {
    return produto.querySelector("h3")?.textContent?.trim() || "Produto";
}

/* ==========================================
   4. BUSCA E FILTROS
========================================== */

/**
 * Combina os filtros de pesquisa,
 * plataforma e categoria.
 */
function filtrarProdutos() {
    const pesquisa = campoBusca?.value.trim().toLowerCase() || "";
    const plataforma = filtroPlataforma?.value || "Todos";
    const categoria = filtroCategoria?.value || "Todos";

    let encontrados = 0;

    produtos.forEach(produto => {
        const nome = obterNome(produto).toLowerCase();

        const plataformaProduto =
            produto.dataset.plataforma || "";

        const categoriaProduto =
            produto.dataset.categoria || "";

        const correspondeBusca =
            nome.includes(pesquisa) ||
            categoriaProduto.toLowerCase().includes(pesquisa);

        const correspondePlataforma =
            plataforma === "Todos" ||
            plataformaProduto === plataforma;

        const correspondeCategoria =
            categoria === "Todos" ||
            categoriaProduto === categoria;

        const exibir =
            correspondeBusca &&
            correspondePlataforma &&
            correspondeCategoria;

        produto.hidden = !exibir;

        if (exibir) {
            encontrados++;
        }
    });

    if (mensagemBusca) {
        mensagemBusca.textContent = encontrados === 0
            ? "Nenhum jogo encontrado. Tente outros filtros."
            : `${encontrados} jogo(s) encontrado(s).`;
    }
}

// Pesquisa enquanto o usuário digita.
if (campoBusca) {
    campoBusca.addEventListener("input", filtrarProdutos);
    campoBusca.addEventListener("keyup", filtrarProdutos);
}

// Filtro de plataforma.
if (filtroPlataforma) {
    filtroPlataforma.addEventListener("change", filtrarProdutos);
}

// Filtro de categoria.
if (filtroCategoria) {
    filtroCategoria.addEventListener("change", filtrarProdutos);
}

// Botões de categorias rápidas.
document.querySelectorAll(".categoria-btn").forEach(botao => {
    botao.addEventListener("click", function() {
        const plataforma = botao.dataset.plataforma || "Todos";

        if (filtroPlataforma) {
            filtroPlataforma.value = plataforma;
        }

        document.querySelectorAll(".categoria-btn").forEach(item => {
            item.classList.remove("ativo");
        });

        botao.classList.add("ativo");

        filtrarProdutos();
    });
});

/* ==========================================
   5. CARRINHO DE COMPRAS
========================================== */

/**
 * Atualiza o carrinho na página.
 */
function atualizarCarrinho() {
    if (!listaCarrinho) return;

    listaCarrinho.replaceChildren();

    let quantidadeTotal = 0;
    let valorTotal = 0;

    carrinho.forEach((item, indice) => {
        quantidadeTotal += item.quantidade;
        valorTotal += item.preco * item.quantidade;

        const elemento = document.createElement("div");
        elemento.className = "item-carrinho";

        const nome = document.createElement("strong");
        nome.textContent = item.nome;

        const preco = document.createElement("p");
        preco.textContent = formatarMoeda(item.preco);

        const controle = document.createElement("div");
        controle.className = "controle-quantidade";

        const diminuir = document.createElement("button");
        diminuir.textContent = "−";
        diminuir.className = "diminuir";
        diminuir.dataset.indice = String(indice);
        diminuir.type = "button";

        const quantidade = document.createElement("span");
        quantidade.textContent = String(item.quantidade);

        const aumentar = document.createElement("button");
        aumentar.textContent = "+";
        aumentar.className = "aumentar";
        aumentar.dataset.indice = String(indice);
        aumentar.type = "button";

        controle.append(diminuir, quantidade, aumentar);

        const subtotal = document.createElement("strong");
        subtotal.textContent = formatarMoeda(
            item.preco * item.quantidade
        );

        const remover = document.createElement("button");
        remover.textContent = "Remover";
        remover.className = "remover-item";
        remover.dataset.indice = String(indice);
        remover.type = "button";

        elemento.append(
            nome,
            preco,
            controle,
            subtotal,
            remover
        );

        listaCarrinho.appendChild(elemento);
    });

    if (contadorCarrinho) {
        contadorCarrinho.textContent = String(quantidadeTotal);
    }

    if (totalCarrinho) {
        totalCarrinho.textContent = formatarMoeda(valorTotal);
    }

    if (mensagemCarrinho) {
        mensagemCarrinho.textContent = carrinho.length
            ? "Produtos adicionados ao carrinho!"
            : "Seu carrinho está vazio.";
    }
}

/**
 * Adiciona um produto ao carrinho.
 * @param {HTMLElement} produto
 */
function adicionarAoCarrinho(produto) {
    const nome = obterNome(produto);
    const preco = obterPreco(produto);

    const quantidadeEscolhida = Math.max(
        1,
        Math.min(99, Number(quantidadeProduto?.value) || 1)
    );

    const existente = carrinho.find(item => item.nome === nome);

    if (existente) {
        existente.quantidade = Math.min(
            99,
            existente.quantidade + quantidadeEscolhida
        );
    } else {
        carrinho.push({
            nome,
            preco,
            quantidade: quantidadeEscolhida
        });
    }

    atualizarCarrinho();

    if (quantidadeProduto) {
        quantidadeProduto.value = "1";
    }

    alert(`${nome} foi adicionado ao carrinho!`);
}

/* ==========================================
   6. EVENTO CLICK
   Adicionar, remover e alterar produtos
========================================== */

document.addEventListener("click", function(event) {
    const alvo = event.target;

    if (!(alvo instanceof Element)) return;

    // Adicionar produto.
    const botaoAdicionar = alvo.closest(".btn-adicionar");

    if (botaoAdicionar) {
        const produto = botaoAdicionar.closest(".card-produto");

        if (produto instanceof HTMLElement) {
            adicionarAoCarrinho(produto);
        }
    }

    // Mostrar ou ocultar detalhes.
    const botaoDetalhes = alvo.closest(".btn-detalhes");

    if (botaoDetalhes) {
        const produto = botaoDetalhes.closest(".card-produto");
        const detalhes = produto?.querySelector(".detalhes-produto");

        if (detalhes instanceof HTMLElement) {
            detalhes.hidden = !detalhes.hidden;

            botaoDetalhes.textContent = detalhes.hidden
                ? "Ver detalhes"
                : "Ocultar detalhes";
        }
    }

    // Aumentar ou diminuir quantidade do carrinho.
    if (alvo.matches(".aumentar, .diminuir")) {
        const indice = Number(alvo.dataset.indice);
        const item = carrinho[indice];

        if (!item) return;

        if (alvo.classList.contains("aumentar")) {
            item.quantidade = Math.min(99, item.quantidade + 1);
        } else {
            item.quantidade--;

            if (item.quantidade <= 0) {
                carrinho.splice(indice, 1);
            }
        }

        atualizarCarrinho();
    }

    // Remover produto individualmente.
    if (alvo.matches(".remover-item")) {
        const indice = Number(alvo.dataset.indice);

        if (carrinho[indice]) {
            carrinho.splice(indice, 1);
            atualizarCarrinho();
        }
    }
});

/* ==========================================
   7. QUANTIDADE DE PRODUTOS
========================================== */

// Aumentar quantidade antes de adicionar ao carrinho.
if (btnAumentar && quantidadeProduto) {
    btnAumentar.addEventListener("click", function() {
        const valor = Number(quantidadeProduto.value) || 1;

        quantidadeProduto.value = String(
            Math.min(99, valor + 1)
        );
    });
}

// Diminuir quantidade antes de adicionar ao carrinho.
if (btnDiminuir && quantidadeProduto) {
    btnDiminuir.addEventListener("click", function() {
        const valor = Number(quantidadeProduto.value) || 1;

        quantidadeProduto.value = String(
            Math.max(1, valor - 1)
        );
    });
}

// Impedir quantidades inválidas.
if (quantidadeProduto) {
    quantidadeProduto.addEventListener("change", function() {
        const valor = Number(quantidadeProduto.value) || 1;

        quantidadeProduto.value = String(
            Math.max(1, Math.min(99, valor))
        );
    });
}

/* ==========================================
   8. LIMPAR CARRINHO
========================================== */

const botaoLimpar = document.querySelector("#btnLimparCarrinho");

if (botaoLimpar) {
    botaoLimpar.addEventListener("click", function() {
        if (carrinho.length === 0) {
            alert("Seu carrinho já está vazio!");
            return;
        }

        if (confirm("Deseja realmente limpar o carrinho?")) {
            carrinho = [];
            atualizarCarrinho();
        }
    });
}

/* ==========================================
   9. FINALIZAR COMPRA
========================================== */

const botaoFinalizar = document.querySelector("#btnFinalizarCompra");

if (botaoFinalizar) {
    botaoFinalizar.addEventListener("click", function() {
        if (carrinho.length === 0) {
            alert("Adicione pelo menos um jogo ao carrinho!");
            return;
        }

        document.querySelector("#checkout")?.scrollIntoView({
            behavior: "smooth"
        });
    });
}

// Abrir carrinho pelo cabeçalho.
const botaoAbrirCarrinho = document.querySelector("#btnAbrirCarrinho");

if (botaoAbrirCarrinho) {
    botaoAbrirCarrinho.addEventListener("click", function() {
        document.querySelector("#carrinho")?.scrollIntoView({
            behavior: "smooth"
        });
    });
}

/* ==========================================
   10. EVENTOS MOUSEOVER E MOUSEOUT
========================================== */

// Destaque dos produtos.
produtos.forEach(produto => {
    const imagem = produto.querySelector(".produto-imagem img");

    produto.addEventListener("mouseover", function() {
        produto.classList.add("produto-destacado");
    });

    produto.addEventListener("mouseout", function(event) {
        if (
            event.relatedTarget instanceof Node &&
            !produto.contains(event.relatedTarget)
        ) {
            produto.classList.remove("produto-destacado");
        }
    });

    // Troca de imagem ao passar o mouse.
    if (imagem instanceof HTMLImageElement) {
        const imagemOriginal = imagem.src;
        const imagemAlternativa = imagem.dataset.hover;

        if (imagemAlternativa) {
            imagem.addEventListener("mouseover", function() {
                imagem.src = imagemAlternativa;
            });

            imagem.addEventListener("mouseout", function() {
                imagem.src = imagemOriginal;
            });
        }
    }
});

// Efeito visual nos botões.
document.querySelectorAll("button").forEach(botao => {
    botao.addEventListener("mouseover", function() {
        botao.classList.add("botao-hover");
    });

    botao.addEventListener("mouseout", function() {
        botao.classList.remove("botao-hover");
    });
});

/* ==========================================
   11. EVENTO KEYDOWN
   Atalhos e navegação pelo teclado
========================================== */

function destacarProdutoSelecionado() {
    const visiveis = produtos.filter(produto => !produto.hidden);

    if (visiveis.length === 0) return;

    visiveis.forEach((produto, indice) => {
        produto.classList.toggle(
            "produto-selecionado",
            indice === produtoSelecionado
        );
    });

    visiveis[produtoSelecionado]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}

document.addEventListener("keydown", function(event) {
    // Ctrl + Enter adiciona o produto selecionado.
    if (event.ctrlKey && event.key === "Enter") {
        const visiveis = produtos.filter(produto => !produto.hidden);
        const produto = visiveis[produtoSelecionado];

        if (produto) {
            adicionarAoCarrinho(produto);
        }
    }

    // Navegação entre produtos visíveis.
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const visiveis = produtos.filter(produto => !produto.hidden);

        if (visiveis.length === 0) return;

        if (event.key === "ArrowRight") {
            produtoSelecionado =
                (produtoSelecionado + 1) % visiveis.length;
        } else {
            produtoSelecionado =
                (produtoSelecionado - 1 + visiveis.length) %
                visiveis.length;
        }

        destacarProdutoSelecionado();
    }
});

/* ==========================================
   12. CONTADOR DE CARACTERES
========================================== */

const campoObservacoes = document.querySelector("#observacoes");
const contadorCaracteres = document.querySelector("#contadorCaracteres");

if (campoObservacoes && contadorCaracteres) {
    campoObservacoes.addEventListener("input", function() {
        contadorCaracteres.textContent = String(
            campoObservacoes.value.length
        );
    });
}

/* ==========================================
   13. VALIDAÇÃO DE E-MAIL
========================================== */

const campoEmail = document.querySelector("#emailCliente");
const erroEmail = document.querySelector("#erroEmail");

if (campoEmail instanceof HTMLInputElement) {
    campoEmail.addEventListener("input", function() {
        const emailValido =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campoEmail.value);

        if (erroEmail) {
            erroEmail.textContent =
                campoEmail.value && !emailValido
                    ? "Digite um e-mail válido."
                    : "";
        }
    });
}

/* ==========================================
   14. VALIDAÇÃO DO NOME
========================================== */

const campoNome = document.querySelector("#nomeCliente");
const erroNome = document.querySelector("#erroNome");

if (campoNome instanceof HTMLInputElement) {
    campoNome.addEventListener("input", function() {
        if (erroNome) {
            erroNome.textContent =
                campoNome.value.trim().length < 3 &&
                campoNome.value.length > 0
                    ? "Digite pelo menos 3 caracteres."
                    : "";
        }
    });
}

/* ==========================================
   15. FORÇA DA SENHA
========================================== */

const campoSenha = document.querySelector("#senhaCliente");
const indicadorSenha = document.querySelector("#forcaSenha");
const erroSenha = document.querySelector("#erroSenha");

if (
    campoSenha instanceof HTMLInputElement &&
    indicadorSenha instanceof HTMLElement
) {
    campoSenha.addEventListener("input", function() {
        const senha = campoSenha.value;

        let pontos = 0;

        if (senha.length >= 8) pontos++;
        if (/[A-Z]/.test(senha)) pontos++;
        if (/[a-z]/.test(senha)) pontos++;
        if (/[0-9]/.test(senha)) pontos++;
        if (/[^A-Za-z0-9]/.test(senha)) pontos++;

        const niveis = [
            "Muito fraca",
            "Fraca",
            "Razoável",
            "Boa",
            "Forte",
            "Muito forte"
        ];

        indicadorSenha.textContent = senha
            ? `Força da senha: ${niveis[pontos]}`
            : "Digite uma senha para verificar sua força.";

        if (erroSenha) {
            erroSenha.textContent =
                senha.length > 0 && senha.length < 8
                    ? "A senha precisa ter pelo menos 8 caracteres."
                    : "";
        }
    });
}

/* ==========================================
   16. EVENTO SUBMIT
   Validação do formulário
========================================== */

if (formulario) {
    formulario.addEventListener("submit", function(event) {
        event.preventDefault();

        const nomeValido =
            campoNome instanceof HTMLInputElement &&
            campoNome.value.trim().length >= 3;

        const emailValido =
            campoEmail instanceof HTMLInputElement &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campoEmail.value);

        const senhaValida =
            campoSenha instanceof HTMLInputElement &&
            campoSenha.value.length >= 8;

        if (erroNome) {
            erroNome.textContent = nomeValido
                ? ""
                : "Informe seu nome completo.";
        }

        if (erroEmail) {
            erroEmail.textContent = emailValido
                ? ""
                : "Informe um e-mail válido.";
        }

        if (erroSenha) {
            erroSenha.textContent = senhaValida
                ? ""
                : "A senha precisa ter pelo menos 8 caracteres.";
        }

        if (!nomeValido || !emailValido || !senhaValida) {
            document.querySelector("#mensagemFormulario").textContent =
                "Verifique os campos e corrija as informações.";

            return;
        }

        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        if (carrinho.length === 0) {
            alert("Adicione pelo menos um produto ao carrinho.");
            return;
        }

        alert(
            "Pedido enviado com sucesso! Obrigado por comprar na Umbrella Games."
        );

        formulario.reset();

        if (contadorCaracteres) {
            contadorCaracteres.textContent = "0";
        }

        if (indicadorSenha) {
            indicadorSenha.textContent =
                "Digite uma senha para verificar sua força.";
        }

        if (erroNome) erroNome.textContent = "";
        if (erroEmail) erroEmail.textContent = "";
        if (erroSenha) erroSenha.textContent = "";

        const mensagemFormulario = document.querySelector(
            "#mensagemFormulario"
        );

        if (mensagemFormulario) {
            mensagemFormulario.textContent = "";
        }

        carrinho = [];
        atualizarCarrinho();
    });
}

/* ==========================================
   17. EVENTO LOAD
   Inicialização da página
========================================== */

window.addEventListener("load", function() {
    atualizarCarrinho();
    filtrarProdutos();

    console.log("Umbrella Games carregada com sucesso!");
});


// ==========================================
// HISTÓRICO DE COMPRAS - UMBRELLA GAMES
// ==========================================

const listaHistorico = document.getElementById("listaHistorico");
const botaoLimparHistorico = document.getElementById("limparHistorico");

const CHAVE_HISTORICO = "umbrellaGamesHistorico";

// Recupera o histórico salvo
function obterHistorico() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_HISTORICO) || "[]");
    } catch (erro) {
        console.error("Erro ao recuperar histórico:", erro);
        return [];
    }
}

// Registra uma nova compra
function registrarCompraHistorico(produtos, total) {
    const historico = obterHistorico();

    const novaCompra = {
        pedido: Date.now(),
        data: new Date().toLocaleString("pt-BR"),
        produtos: produtos,
        total: Number(total)
    };

    historico.unshift(novaCompra);

    localStorage.setItem(
        CHAVE_HISTORICO,
        JSON.stringify(historico.slice(0, 5))
    );

    mostrarHistorico();
}

// Exibe o histórico
function mostrarHistorico() {
    if (!listaHistorico) return;

    const historico = obterHistorico();
    listaHistorico.innerHTML = "";

    if (historico.length === 0) {
        listaHistorico.innerHTML =
            '<p class="historico-vazio">Você ainda não realizou nenhuma compra.</p>';
        return;
    }

    historico.forEach(compra => {
        const item = document.createElement("article");
        item.className = "historico-item";

        const titulo = document.createElement("h3");
        titulo.textContent = "Pedido #" + String(compra.pedido).slice(-6);

        const data = document.createElement("p");
        data.textContent = "Data: " + compra.data;

        const listaJogos = document.createElement("div");
        listaJogos.className = "historico-jogos";

        // Exibe os jogos com imagens
        if (Array.isArray(compra.produtos)) {
            compra.produtos.forEach(produto => {
                const card = document.createElement("div");
                card.className = "historico-jogo-card";

                const imagem = document.createElement("img");
                imagem.src = produto.imagem;
                imagem.alt = produto.nome;

                const informacoes = document.createElement("div");
                informacoes.className = "historico-jogo-info";

                const nome = document.createElement("strong");
                nome.textContent = produto.nome;

                const quantidade = document.createElement("p");
                quantidade.textContent =
                    "Quantidade: " + produto.quantidade + "x";

                informacoes.append(nome, quantidade);
                card.append(imagem, informacoes);
                listaJogos.appendChild(card);
            });
        } else {
            // Mantém as compras antigas que foram salvas como texto
            const produtosAntigos = document.createElement("p");
            produtosAntigos.textContent = "Produtos: " + compra.produtos;
            listaJogos.appendChild(produtosAntigos);
        }

        const status = document.createElement("p");
        status.className = "historico-status";
        status.textContent = "✓ Compra concluída";

        const valor = document.createElement("span");
        valor.className = "historico-valor";
        valor.textContent = Number(compra.total).toLocaleString(
            "pt-BR",
            { style: "currency", currency: "BRL" }
        );

        item.append(titulo, data, listaJogos, status, valor);
        listaHistorico.appendChild(item);
    });
}

// Botão para limpar o histórico
if (botaoLimparHistorico) {
    botaoLimparHistorico.addEventListener("click", () => {
        if (confirm("Deseja realmente apagar todo o histórico?")) {
            localStorage.removeItem(CHAVE_HISTORICO);
            mostrarHistorico();
        }
    });
}

// ==========================================
// INTEGRAÇÃO COM O CHECKOUT
// ==========================================

const formularioCheckout = document.getElementById("formCheckout");

if (formularioCheckout) {
    formularioCheckout.addEventListener("submit", function() {

        if (typeof carrinho === "undefined" || carrinho.length === 0) {
            return;
        }

        // Salva os dados e as imagens antes de limpar o carrinho
        const produtosAntes = carrinho.map(produto => {
            let imagem = "imagens/banner.jpg";

            if (produto.nome.includes("God of War")) {
                imagem = "imagens/jogo1.jpg";
            } else if (produto.nome.includes("Forza")) {
                imagem = "imagens/jogo2.jpg";
            } else if (produto.nome.includes("Minecraft")) {
                imagem = "imagens/jogo3.jpg";
            } else if (produto.nome.includes("Resident Evil")) {
                imagem = "imagens/jogo4.jpg"
            } else if (produto.nome.includes("Stardew Valley")) {
    imagem = "imagens/jogo5.jpg";
}
            return {
                nome: produto.nome,
                quantidade: produto.quantidade,
                preco: produto.preco,
                imagem: imagem
            };
        });

        const totalAntes = carrinho.reduce((soma, produto) => {
            return soma + (produto.preco * produto.quantidade);
        }, 0);

        setTimeout(function() {
            if (carrinho.length === 0) {
                registrarCompraHistorico(produtosAntes, totalAntes);
            }
        }, 150);

    }, true);
}

// Carrega o histórico ao abrir a página
mostrarHistorico();

