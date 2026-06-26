/* ---- funções de armazenamento (localStorage) ---- */

function getAgendamentos() {
    let dados = localStorage.getItem('navalha_agendamentos');
    if (dados) return JSON.parse(dados);
    return [];
}

function setAgendamentos(lista) {
    localStorage.setItem('navalha_agendamentos', JSON.stringify(lista));
}

function getUsuarios() {
    let dados = localStorage.getItem('navalha_usuarios');
    let usuarios = dados ? JSON.parse(dados) : [];

    // Garante que o dono sempre existe
    let temDono = false;
    for (let i = 0; i < usuarios.length; i++) {
        if (usuarios[i].role == 'dono') {
            temDono = true;
            break;
        }
    }

    if (!temDono) {
        usuarios.push({ id: 'dono_001', nome: 'Dono', telefone: '00000000000', senha: 'dono123', role: 'dono' });
        localStorage.setItem('navalha_usuarios', JSON.stringify(usuarios));
    }

    return usuarios;
}

function setUsuarios(lista) {
    localStorage.setItem('navalha_usuarios', JSON.stringify(lista));
}

function getUsuarioLogado() {
    let dados = sessionStorage.getItem('navalha_usuario');
    if (dados) return JSON.parse(dados);
    return null;
}

function setUsuarioLogado(usuario) {
    sessionStorage.setItem('navalha_usuario', JSON.stringify(usuario));
}

/* ---- funções de censura de dados ---- */

function censurarNome(nome) {
    if (nome == '' || nome == null) return '***';

    let partes = nome.trim().split(' ');
    let primeiro = partes[0];
    let censurado = primeiro[0] + '***';

    if (partes.length > 1) {
        censurado = censurado + ' ' + '***';
    }

    return censurado;
}

function censurarTelefone(telefone) {
    // Remove tudo que não é número
    let limpo = telefone.replace(/\D/g, '');

    if (limpo.length < 4) return '***';

    return limpo.substring(0, 2) + '****' + limpo.substring(limpo.length - 2);
}

/* ---- função de logout ---- */

function sair() {
    sessionStorage.removeItem('navalha_usuario');
    window.location.href = 'Login.html';
}

/* ---- variáveis da página de agendamento ---- */

var servicoSelecionado = '';
var horarioSelecionado = '';

/* ---- funções da página de agendamento ---- */

function selecionarServico(elemento, servico) {
    // Remove seleção de todos os botões de serviço
    let botoes = document.getElementsByClassName('btn-servico');
    for (let i = 0; i < botoes.length; i++) {
        botoes[i].className = 'btn-servico';
    }

    // Seleciona o botão clicado
    elemento.className = 'btn-servico selecionado';
    servicoSelecionado = servico;
}

function selecionarHorario(elemento) {
    if (elemento.disabled) return;

    // Remove seleção de todos os botões de horário
    let botoes = document.getElementsByClassName('btn-horario');
    for (let i = 0; i < botoes.length; i++) {
        botoes[i].className = 'btn-horario';
    }

    // Seleciona o botão clicado
    elemento.className = 'btn-horario selecionado';
    horarioSelecionado = elemento.innerText;
}

function marcarHorariosOcupados() {
    let agendamentos = getAgendamentos();
    let botoes = document.getElementsByClassName('btn-horario');

    for (let i = 0; i < botoes.length; i++) {
        let horario = botoes[i].innerText;

        for (let j = 0; j < agendamentos.length; j++) {
            if (agendamentos[j].horario == horario) {
                botoes[i].disabled = true;
                break;
            }
        }
    }
}

function confirmarAgendamento() {
    let nome = document.getElementById('ag-nome').value;
    let telefone = document.getElementById('ag-tel').value;
    let msgErro = document.getElementById('msg-erro');

    msgErro.style.display = 'none';

    if (nome.trim() == '') {
        msgErro.innerText = 'Digite seu nome!';
        msgErro.style.display = 'block';
        document.getElementById('ag-nome').focus();
        return false;
    }

    if (telefone.trim() == '') {
        msgErro.innerText = 'Digite seu WhatsApp!';
        msgErro.style.display = 'block';
        document.getElementById('ag-tel').focus();
        return false;
    }

    if (horarioSelecionado == '') {
        msgErro.innerText = 'Selecione um horário!';
        msgErro.style.display = 'block';
        return false;
    }

    let usuario = getUsuarioLogado();
    let agendamentos = getAgendamentos();

    let novo = {
        id: Date.now().toString(),
        clienteId: usuario ? usuario.id : 'anonimo',
        nome: nome,
        telefone: telefone,
        servico: servicoSelecionado != '' ? servicoSelecionado : 'Não informado',
        horario: horarioSelecionado
    };

    agendamentos.push(novo);
    setAgendamentos(agendamentos);

    alert('Agendamento confirmado! Horário: ' + horarioSelecionado);

    // Reseta o formulário
    document.getElementById('ag-nome').value = '';
    document.getElementById('ag-tel').value = '';
    servicoSelecionado = '';
    horarioSelecionado = '';

    let botoes = document.getElementsByClassName('btn-servico');
    for (let i = 0; i < botoes.length; i++) {
        botoes[i].className = 'btn-servico';
    }

    marcarHorariosOcupados();
}

/* ---- funções da página de agenda ---- */

function carregarAgenda() {
    let lista = document.getElementById('lista-agenda');
    let agendamentos = getAgendamentos();
    let usuario = getUsuarioLogado();

    let isDono = usuario != null && usuario.role == 'dono';

    if (agendamentos.length == 0) {
        lista.innerHTML = '<div class="vazio">Nenhum horário agendado.</div>';
        return;
    }

    lista.innerHTML = '';

    for (let i = 0; i < agendamentos.length; i++) {
        let item = agendamentos[i];
        let ehMeu = usuario != null && item.clienteId == usuario.id;
        let podeVer = isDono || ehMeu;
        let podeCancelar = isDono || ehMeu;

        let nome = podeVer ? item.nome : censurarNome(item.nome);
        let telefone = podeVer ? item.telefone : censurarTelefone(item.telefone);
        let classeCard = ehMeu ? 'card-agendamento meu' : 'card-agendamento outro';
        let classeLinhaNome = podeVer ? 'card-linha' : 'card-linha censurado';
        let classeLinhaTel = podeVer ? 'card-linha' : 'card-linha censurado';

        let badgeMeu = ehMeu ? '<span class="badge-meu">Seu agendamento</span><br>' : '';

        let btnCancelar = '';
        if (podeCancelar) {
            btnCancelar = '<button id="btn-cancelar" onclick="cancelarAgendamento(\'' + item.id + '\')">🗑 Cancelar Agendamento</button>';
        }

        let card = '<div class="' + classeCard + '">' +
            badgeMeu +
            '<div class="card-topo">' +
                '<span class="card-hora">⏱ ' + item.horario + '</span>' +
                '<span class="badge-servico">' + item.servico + '</span>' +
            '</div>' +
            '<div class="' + classeLinhaNome + '">👤 ' + nome + '</div>' +
            '<div class="' + classeLinhaTel + '">📞 ' + telefone + '</div>' +
            btnCancelar +
        '</div>';

        lista.innerHTML += card;
    }
}

function cancelarAgendamento(id) {
    let confirmar = confirm('Deseja cancelar esse agendamento?');
    if (!confirmar) return;

    let agendamentos = getAgendamentos();
    let novaLista = [];

    for (let i = 0; i < agendamentos.length; i++) {
        if (agendamentos[i].id != id) {
            novaLista.push(agendamentos[i]);
        }
    }

    setAgendamentos(novaLista);
    carregarAgenda();
}

/* ---- funções de login ---- */

function fazerLogin() {
    let telefone = document.getElementById('login-tel').value;
    let senha = document.getElementById('login-senha').value;
    let msgErro = document.getElementById('msg-erro');

    msgErro.style.display = 'none';

    if (telefone.trim() == '') {
        msgErro.innerText = 'Digite seu telefone!';
        msgErro.style.display = 'block';
        document.getElementById('login-tel').focus();
        return false;
    }

    if (senha.trim() == '') {
        msgErro.innerText = 'Digite sua senha!';
        msgErro.style.display = 'block';
        document.getElementById('login-senha').focus();
        return false;
    }

    let usuarios = getUsuarios();
    let usuarioEncontrado = null;

    for (let i = 0; i < usuarios.length; i++) {
        if (usuarios[i].telefone == telefone && usuarios[i].senha == senha) {
            usuarioEncontrado = usuarios[i];
            break;
        }
    }

    if (usuarioEncontrado == null) {
        msgErro.innerText = 'Telefone ou senha incorretos!';
        msgErro.style.display = 'block';
        return false;
    }

    setUsuarioLogado(usuarioEncontrado);
    window.location.href = 'index.html';
}

/* ---- funções de cadastro ---- */

function fazerCadastro() {
    let nome = document.getElementById('cad-nome').value;
    let telefone = document.getElementById('cad-tel').value;
    let senha = document.getElementById('cad-senha').value;
    let confirmar = document.getElementById('cad-confirmar').value;
    let msgErro = document.getElementById('msg-erro');

    msgErro.style.display = 'none';

    if (nome.trim() == '') {
        msgErro.innerText = 'Digite seu nome!';
        msgErro.style.display = 'block';
        document.getElementById('cad-nome').focus();
        return false;
    }

    if (telefone.trim() == '') {
        msgErro.innerText = 'Digite seu telefone!';
        msgErro.style.display = 'block';
        document.getElementById('cad-tel').focus();
        return false;
    }

    if (senha.trim() == '') {
        msgErro.innerText = 'Digite uma senha!';
        msgErro.style.display = 'block';
        document.getElementById('cad-senha').focus();
        return false;
    }

    if (senha.length < 4) {
        msgErro.innerText = 'A senha deve ter pelo menos 4 caracteres!';
        msgErro.style.display = 'block';
        return false;
    }

    if (senha != confirmar) {
        msgErro.innerText = 'As senhas não coincidem!';
        msgErro.style.display = 'block';
        return false;
    }

    let usuarios = getUsuarios();

    for (let i = 0; i < usuarios.length; i++) {
        if (usuarios[i].telefone == telefone) {
            msgErro.innerText = 'Esse telefone já está cadastrado!';
            msgErro.style.display = 'block';
            return false;
        }
    }

    let novo = {
        id: Date.now().toString(),
        nome: nome,
        telefone: telefone,
        senha: senha,
        role: 'cliente'
    };

    usuarios.push(novo);
    setUsuarios(usuarios);
    setUsuarioLogado(novo);

    alert('Conta criada com sucesso! Bem-vindo, ' + nome + '!');
    window.location.href = 'index.html';
}
