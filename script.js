// BANCO DE DADOS LOCAL
let servicosDiesel = JSON.parse(localStorage.getItem('meusServicos')) || [
    { id: 1, nome: "Passar Scanner", preco: 150 },
    { id: 2, nome: "Troca de Óleo e Filtros", preco: 200 },
    { id: 3, nome: "Sistema Arla 32 (Limpeza)", preco: 450 }
];

// INICIALIZAR APP
document.addEventListener('DOMContentLoaded', renderizarServicos);

function renderizarServicos() {
    const listaDiv = document.getElementById('listaServicos');
    if(!listaDiv) return;
    listaDiv.innerHTML = "";

    servicosDiesel.forEach(s => {
        listaDiv.innerHTML += `
            <div class="servico-item-container">
                <label class="flex items-center cursor-pointer flex-1">
                    <input type="checkbox" class="servico-item-check" data-preco="${s.preco}" data-nome="${s.nome}" onchange="calcularLucroReal()">
                    <span class="ml-3 font-medium text-gray-700">${s.nome}</span>
                </label>
                <div class="flex items-center gap-3">
                    <span class="font-bold text-blue-900">R$ ${s.preco.toFixed(2)}</span>
                    <button onclick="removerServico(${s.id})" class="text-red-400 font-bold px-2">×</button>
                </div>
            </div>
        `;
    });
}

function adicionarServico() {
    const nome = document.getElementById('novoNome').value;
    const preco = parseFloat(document.getElementById('novoPreco').value);

    if (nome && preco) {
        servicosDiesel.push({ id: Date.now(), nome, preco });
        localStorage.setItem('meusServicos', JSON.stringify(servicosDiesel));
        renderizarServicos();
        document.getElementById('novoNome').value = "";
        document.getElementById('novoPreco').value = "";
    } else {
        alert("Preencha nome e preço!");
    }
}

function removerServico(id) {
    if(confirm("Excluir serviço do banco?")) {
        servicosDiesel = servicosDiesel.filter(s => s.id !== id);
        localStorage.setItem('meusServicos', JSON.stringify(servicosDiesel));
        renderizarServicos();
    }
}

function abrirPainelMecanico() {
    const senha = prompt("Senha de acesso:");
    if (senha === "123") {
        document.getElementById('modalMecanico').classList.remove('hidden');
        calcularLucroReal();
    } else {
        alert("Acesso Negado!");
    }
}

function fecharPainel() {
    document.getElementById('modalMecanico').classList.add('hidden');
}

function calcularLucroReal() {
    const selecionados = document.querySelectorAll('.servico-item-check:checked');
    const origemPecas = document.getElementById('origemPecas').value;
    let bruto = 0;

    selecionados.forEach(item => {
        let p = parseFloat(item.getAttribute('data-preco'));
        if (origemPecas === 'cliente') p *= 1.3;
        bruto += p;
    });

    const custoFixo = parseFloat(document.getElementById('custoOperacional').value) || 0;
    const imposto = parseFloat(document.getElementById('impostoPorcentagem').value) || 0;
    const liquido = bruto - custoFixo - (bruto * (imposto/100));

    if(document.getElementById('pBruto')) {
        document.getElementById('pBruto').innerText = `R$ ${bruto.toFixed(2)}`;
        document.getElementById('pLucroLiquido').innerText = `R$ ${liquido.toFixed(2)}`;
    }
}

function gerarOrcamento() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const cliente = document.getElementById('dadosCliente').value || "Cliente";
    const selecionados = document.querySelectorAll('.servico-item-check:checked');
    const origem = document.getElementById('origemPecas').value;

    if (selecionados.length === 0) return alert("Selecione pelo menos um serviço!");

    doc.setFontSize(20);
    doc.text("ORÇAMENTO MECÂNICA DIESEL", 105, 20, { align: "center" });
    doc.setFontSize(10);
    doc.text(`Cliente: ${cliente}`, 20, 40);

    const rows = [];
    let total = 0;

    selecionados.forEach(item => {
        let preco = parseFloat(item.getAttribute('data-preco'));
        if (origem === 'cliente') preco *= 1.3;
        total += preco;
        rows.push([item.getAttribute('data-nome'), `R$ ${preco.toFixed(2)}`]);
    });

    doc.autoTable({
        startY: 55,
        head: [['Descrição do Serviço', 'Subtotal']],
        body: rows,
    });

    doc.text(`TOTAL: R$ ${total.toFixed(2)}`, 20, doc.lastAutoTable.finalY + 15);
    doc.save(`Orcamento_${cliente}.pdf`);
    
    const msg = window.encodeURIComponent(`Olá ${cliente}, seu orçamento Diesel no valor de R$ ${total.toFixed(2)} está pronto.`);
    window.open(`https://api.whatsapp.com/send?text=${msg}`);
}