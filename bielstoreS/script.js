const produtos = [
    { id: 1, nome: "Caderno Universitário 10 Matérias", imagem: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=400&q=80", preco: 32.90 },
    { id: 2, nome: "Kit Canetas Gel Coloridas (12 un)", imagem: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=400&q=80", preco: 24.50 },
    { id: 3, nome: "Mochila Escolar Ergonômica Black", imagem: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80", preco: 189.90 },
    { id: 4, nome: "Estojo Organizador de Lápis Box", imagem: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=400&q=80", preco: 45.00 },
    { id: 5, nome: "Caixa Lápis de Cor Faber 24 Cores", imagem: "https://images.unsplash.com/photo-1519751138087-5bf79df62d5b?auto=format&fit=crop&w=400&q=80", preco: 39.90 },
    { id: 6, nome: "Lapiseira Técnica Premium 0.7mm", imagem: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=400&q=80", preco: 18.20 },
    { id: 7, nome: "Bloco de Notas Adesivas Neon", imagem: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=400&q=80", preco: 12.40 },
    { id: 8, nome: "Calculadora Científica Padrão", imagem: "https://images.unsplash.com/photo-1574634534894-89d7576c8259?auto=format&fit=crop&w=400&q=80", preco: 79.00 },
    { id: 9, nome: "Kit Réguas e Esquadros Acrílicos", imagem: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=400&q=80", preco: 15.60 }
];

let bancoUsuarios = JSON.parse(localStorage.getItem("school_banco_usuarios")) || [];
let usuarioLogado = JSON.parse(localStorage.getItem("school_usuario_logado")) || null;
let carrinho = [];
let authModo = "login";

const gridProdutos = document.getElementById("products-grid");
const lblUsuarioNome = document.getElementById("lbl-user-name");
const toastContainer = document.getElementById("toast-container");
const cartCount = document.getElementById("cart-count");
const btnLoginTrigger = document.getElementById("btn-login-trigger");
const playerHud = document.getElementById("player-hud");
const inputCep = document.getElementById("txt-cep");
const inputCardNum = document.getElementById("txt-cartao-numero");
const inputCardVal = document.getElementById("txt-cartao-validade");
const inputCardCvv = document.getElementById("txt-cartao-cvv");

function renderizarLoja() {
    gridProdutos.innerHTML = "";
    produtos.forEach(prod => {
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <img src="${prod.imagem}" alt="${prod.nome}" class="product-image">
            <div class="product-details">
                <div class="product-name">${prod.nome}</div>
                <div class="product-rewards">
                    <span class="prod-price">R$ ${prod.preco.toFixed(2)}</span>
                </div>
                <button class="btn btn-primary" onclick="adicionarAoCarrinho(${prod.id})">Adicionar ao Carrinho</button>
            </div>
        `;
        gridProdutos.appendChild(card);
    });

    if (usuarioLogado) {
        btnLoginTrigger.classList.add("hidden");
        playerHud.classList.remove("hidden");
        atualizarHUD();
    } else {
        btnLoginTrigger.classList.remove("hidden");
        playerHud.classList.add("hidden");
    }
}

function abrirAuthModal() {
    document.getElementById("auth-modal").classList.remove("hidden");
    mudarAuthAba("login");
}

function fecharModal(id) {
    document.getElementById(id).classList.add("hidden");
}

function mudarAuthAba(modo) {
    authModo = modo;
    const tabLogin = document.getElementById("tab-login");
    const tabCadastro = document.getElementById("tab-cadastro");
    const groupNome = document.getElementById("group-nome");
    const btnSubmit = document.getElementById("btn-auth-submit");

    if (modo === "login") {
        tabLogin.classList.add("active");
        tabCadastro.classList.remove("active");
        groupNome.classList.add("hidden");
        document.getElementById("txt-auth-nome").removeAttribute("required");
        btnSubmit.innerText = "Entrar";
    } else {
        tabLogin.classList.remove("active");
        tabCadastro.classList.add("active");
        groupNome.classList.remove("hidden");
        document.getElementById("txt-auth-nome").setAttribute("required", "true");
        btnSubmit.innerText = "Criar Conta";
    }
}

function processarAuth(event) {
    event.preventDefault();
    const nome = document.getElementById("txt-auth-nome").value.trim();
    const email = document.getElementById("txt-auth-email").value.trim().toLowerCase();
    const senha = document.getElementById("txt-auth-senha").value;

    if (authModo === "cadastro") {
        const existe = bancoUsuarios.find(u => u.email === email);
        if (existe) {
            exibirNotificacao("Este e-mail já está registrado!", "error");
            return;
        }

        const novoUsuario = { nome: nome, email: email, senha: senha };
        bancoUsuarios.push(novoUsuario);
        localStorage.setItem("school_banco_usuarios", JSON.stringify(bancoUsuarios));
        exibirNotificacao("Conta criada! Faça login para entrar.", "success");
        mudarAuthAba("login");
        document.getElementById("auth-form").reset();
    } else {
        const usuario = bancoUsuarios.find(u => u.email === email && u.senha === senha);
        if (!usuario) {
            exibirNotificacao("E-mail ou senha incorretos!", "error");
            return;
        }

        usuarioLogado = usuario;
        localStorage.setItem("school_usuario_logado", JSON.stringify(usuarioLogado));
        fecharModal("auth-modal");
        renderizarLoja();
        exibirNotificacao(`Bem-vindo, ${usuarioLogado.nome}!`, "success");
    }
}

function fazerLogout() {
    usuarioLogado = null;
    localStorage.removeItem("school_usuario_logado");
    carrinho = [];
    playerHud.classList.add("hidden");
    btnLoginTrigger.classList.remove("hidden");
    cartCount.innerText = "0";
    exibirNotificacao("Sessão finalizada.", "success");
    renderizarLoja();
}

function atualizarHUD() {
    if (!usuarioLogado) return;
    if (lblUsuarioNome) lblUsuarioNome.innerText = usuarioLogado.nome;
    cartCount.innerText = carrinho.reduce((acc, item) => acc + item.qtd, 0);
}

function adicionarAoCarrinho(id) {
    if (!usuarioLogado) {
        exibirNotificacao("Faça login antes de adicionar itens ao carrinho.", "error");
        abrirAuthModal();
        return;
    }
    const prod = produtos.find(p => p.id === id);
    const itemNoCarrinho = carrinho.find(item => item.id === id);

    if (itemNoCarrinho) {
        itemNoCarrinho.qtd++;
    } else {
        carrinho.push({ ...prod, qtd: 1 });
    }

    exibirNotificacao(`${prod.nome} adicionado!`);
    atualizarHUD();
}

function removerDoCarrinho(id) {
    carrinho = carrinho.filter(item => item.id !== id);
    atualizarResumoCarrinho();
    atualizarHUD();
}

function abrirCarrinho() {
    if (!usuarioLogado) {
        exibirNotificacao("Faça login antes de abrir o carrinho.", "error");
        abrirAuthModal();
        return;
    }
    document.getElementById("cart-modal").classList.remove("hidden");
    atualizarResumoCarrinho();
}

function atualizarResumoCarrinho() {
    const container = document.getElementById("cart-items-container");
    container.innerHTML = "";

    let totalQty = 0;
    let precoTotal = 0;

    if (carrinho.length === 0) {
        container.innerHTML = "<p style='text-align:center; color:gray;'>Seu carrinho está vazio.</p>";
        document.getElementById("btn-go-checkout").disabled = true;
    } else {
        document.getElementById("btn-go-checkout").disabled = false;
        carrinho.forEach(item => {
            totalQty += item.qtd;
            precoTotal += item.preco * item.qtd;

            const div = document.createElement("div");
            div.className = "cart-item";
            div.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.nome} (x${item.qtd})</h4>
                    <p style="color: gray;">R$ ${(item.preco * item.qtd).toFixed(2)}</p>
                </div>
                <button class="btn btn-danger" onclick="removerDoCarrinho(${item.id})">Remover</button>
            `;
            container.appendChild(div);
        });
    }

    document.getElementById("cart-total-qty").innerText = totalQty;
    document.getElementById("cart-total-price").innerText = precoTotal.toFixed(2);
}

function irParaCheckout() {
    if (carrinho.length === 0) return;
    fecharModal("cart-modal");
    document.getElementById("checkout-modal").classList.remove("hidden");
}

inputCep.addEventListener("blur", () => {
    let cep = inputCep.value.replace(/\D/g, "");
    if (cep.length !== 8) return;

    fetch(`https://viacep.com.br/ws/${cep}/json/`)
        .then(res => res.json())
        .then(dados => {
            if (!dados.erro) {
                document.getElementById("txt-rua").value = dados.logradouro;
                document.getElementById("txt-cidade").value = `${dados.localidade} - ${dados.uf}`;
                document.getElementById("txt-numero").focus();
            } else {
                exibirNotificacao("CEP não encontrado!", "error");
            }
        })
        .catch(() => exibirNotificacao("Falha ao buscar CEP.", "error"));
});

function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, "");
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(10, 11))) return false;
    return true;
}

function controlarExibicaoPagamento() {
    const metodo = document.getElementById("sel-pagamento").value;
    const pixArea = document.getElementById("pix-area");
    const cartaoArea = document.getElementById("cartao-area");

    pixArea.classList.add("hidden");
    cartaoArea.classList.add("hidden");

    inputCardNum.removeAttribute("required");
    inputCardVal.removeAttribute("required");
    inputCardCvv.removeAttribute("required");

    if (metodo === "pix") {
        pixArea.classList.remove("hidden");
    } else if (metodo === "cartao") {
        cartaoArea.classList.remove("hidden");
        inputCardNum.setAttribute("required", "true");
        inputCardVal.setAttribute("required", "true");
        inputCardCvv.setAttribute("required", "true");
    }
}

inputCardNum.addEventListener("input", (e) => {
    let valor = e.target.value.replace(/\D/g, ""); 
    valor = valor.replace(/(\d{4})(?=\d)/g, "$1 "); 
    e.target.value = valor;
});

inputCardVal.addEventListener("input", (e) => {
    let valor = e.target.value.replace(/\D/g, "");
    if (valor.length > 2) {
        valor = valor.substring(0, 2) + "/" + valor.substring(2, 4);
    }
    e.target.value = valor;
});

inputCardCvv.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, ""); 
});

function copiarChavePix() {
    const chave = document.getElementById("txt-pix-key");
    chave.select();
    chave.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(chave.value);
    exibirNotificacao("Chave Pix copiada com sucesso!", "success");
}

function finalizarCompra(event) {
    event.preventDefault();
    const cpfInput = document.getElementById("txt-cpf").value;
    const metodo = document.getElementById("sel-pagamento").value;

    if (!validarCPF(cpfInput)) {
        exibirNotificacao("CPF inválido! Digite um CPF existente.", "error");
        return;
    }

    if (metodo === "cartao") {
        const numPuro = inputCardNum.value.replace(/\s/g, "");
        const validade = inputCardVal.value;
        const cvv = inputCardCvv.value;

        if (numPuro.length < 16) {
            exibirNotificacao("Cartão inválido! Insira os 16 dígitos.", "error");
            return;
        }
        if (!/^\d{2}\/\d{2}$/.test(validade)) {
            exibirNotificacao("Validade incorreta! Use o padrão MM/AA.", "error");
            return;
        }
        const mes = parseInt(validade.split("/")[0]);
        if (mes < 1 || mes > 12) {
            exibirNotificacao("Mês de validade inválido (01 a 12).", "error");
            return;
        }
        if (cvv.length < 3) {
            exibirNotificacao("Código CVV inválido! Requer 3 dígitos.", "error");
            return;
        }
    }

    fecharModal("checkout-modal");
    document.getElementById("pix-area").classList.add("hidden");
    document.getElementById("cartao-area").classList.add("hidden");
    document.getElementById("checkout-form").reset();
    
    exibirNotificacao(`Pedido Recebido! Obrigado por comprar conosco.`, "success");
    
    carrinho = [];
    atualizarHUD();
}

function exibirNotificacao(txt, classe = "") {
    const toast = document.createElement("div");
    toast.className = `toast ${classe}`;
    toast.innerText = txt;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

window.onload = renderizarLoja;