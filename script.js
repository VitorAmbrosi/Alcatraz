const tab = document.getElementById('tabuleiro')
const prisao = document.getElementById('prisao')
const barco = document.getElementById('barco')

let jogadorAtual = 0
let jogada = 0

const tabuleiro = []

const jogadores = ['jogador1', 'jogador2'].map((nome, idx) => {
    const peao = document.createElement('div')
    peao.classList.add('jogador')
    peao.setAttribute('id', nome)
    peao.setAttribute('data-player', idx)
    peao.setAttribute('data-cela', true)
    peao.setAttribute('data-x', null)
    peao.setAttribute('data-y', null)

    peao.addEventListener('click', (e) => {
        e.stopPropagation()
        if (idx === jogadorAtual) {
            document.querySelectorAll('.jogador').forEach(j => j.classList.remove('atual'))
            peao.classList.toggle('atual')
        }
    })

    prisao.appendChild(peao)
    return { x: null, y: null, cela: true, element: peao }
})

const guardas = [
    { y: 2, x: 1 },
    { y: 4, x: 2 },
    { y: 6, x: 3 },
    { y: 8, x: 4 },
    { y: 9, x: 5 },
    { y: 7, x: 7 },
    { y: 5, x: 8 },
    { y: 3, x: 9 },
].map(g => {
    const element = document.createElement('div')
    element.classList.add('guarda')
    element.innerText = '💂'
    return { ...g, element }
})

function enviarParaCela(jogador) {
    if (jogador.element.parentNode) {
        jogador.element.parentNode.removeChild(jogador.element)
    }
    jogador.x = null
    jogador.y = null
    jogador.cela = true
    jogador.element.classList.remove('atual')
    prisao.appendChild(jogador.element)
}

function salvarEstadoDoJogo() {
    const estado = {
        jogadores: jogadores.map(j => ({
            x: j.x,
            y: j.y,
            cela: j.cela
        })),
        guardas: guardas.map(g => ({ x: g.x, y: g.y })),
        jogadorAtual,
        jogada
    }

    fetch('jogo.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(estado)
    })
}

function resetarJogo() {
    fetch('jogo.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true })
    }).then(() => location.reload())
}

function atualiza() {
    jogadorAtual = (jogadorAtual + 1) % 2
    jogada++
    salvarEstadoDoJogo()
}

function moverGuarda(jogador, guarda, XAnterior, YAnterior) {
    if (guarda.element.parentNode) {
        guarda.element.parentNode.removeChild(guarda.element)
    }

    let Playerandou = null

    if (jogador.cela || XAnterior === null || YAnterior === null) {
        Playerandou = Math.abs(jogador.y)
    } else {
        Playerandou = Math.abs((XAnterior - jogador.x) + (YAnterior - jogador.y))
    }

    if (guarda.y == jogador.y) {
        if (guarda.x > jogador.x) {
            guarda.x -= Playerandou
            if (guarda.x <= jogador.x) {
                alert("Você foi pego por um guarda! Voltando para a cela.")
                enviarParaCela(jogador)
            }
        } else if (guarda.x < jogador.x) {
            guarda.x += Playerandou
            if (guarda.x >= jogador.x) {
                alert("Você foi pego por um guarda! Voltando para a cela.")
                enviarParaCela(jogador)
            }
        }
    }

    if (guarda.x === jogador.x && guarda.y === jogador.y) {
        alert("Você foi pego por um guarda! Voltando para a cela.")
        enviarParaCela(jogador)
    }

    const final = tabuleiro.find(btn => btn.y === guarda.y && btn.x === guarda.x)
    if (final) final.element.appendChild(guarda.element)
}

function verificaCaminhoLimpo(guardas, local, jogador) {
    if (jogador.cela) return false
    return guardas.some(g => g.x === local.x && Math.min(g.y, jogador.y) < g.y && g.y < Math.max(g.y, jogador.y)) ||
           guardas.some(g => g.y === local.y && Math.min(g.x, jogador.x) < g.x && g.x < Math.max(g.x, jogador.x))
}

for (let i = 80; i >= 0; i--) {
    const btn = document.createElement('button')
    btn.classList.add('btn')
    const linha = Math.floor(i / 9) + 1
    const coluna = (i % 9) + 1

    const local = { y: linha, x: coluna, element: btn }
    const g = guardas.find(g => linha === g.y && coluna === g.x)
    if (g) btn.appendChild(g.element)

    btn.addEventListener('click', () => {
        const peaoAtual = jogadores[jogadorAtual]

        if (!peaoAtual.element.classList.contains('atual')) return

        if (!peaoAtual.cela &&
            peaoAtual.x !== null && peaoAtual.y !== null &&
            peaoAtual.x !== local.x && peaoAtual.y !== local.y) {
            alert('Jogada inválida: movimento na diagonal não é permitido.')
            peaoAtual.element.classList.remove('atual')
            return
        }

        if (!peaoAtual.cela &&
            peaoAtual.x === local.x && peaoAtual.y === local.y) {
            alert('Jogada inválida: não é possível ficar na mesma casa.')
            peaoAtual.element.classList.remove('atual')
            return
        }

        if (btn.querySelector('.jogador')) {
            alert('Jogada inválida: casa ocupada.')
            return
        }

        if (verificaCaminhoLimpo(guardas, local, peaoAtual)) {
            alert('Jogada inválida: você não pode passar por cima de um guarda.')
            return
        }

        const xAntigo = peaoAtual.x
        const yAntigo = peaoAtual.y

        btn.appendChild(peaoAtual.element)
        peaoAtual.x = local.x
        peaoAtual.y = local.y
        peaoAtual.cela = false
        peaoAtual.element.classList.remove('atual')

        const guardaNaLinha = guardas.find(g => g.y === local.y)
        if (guardaNaLinha) {
            moverGuarda(peaoAtual, guardaNaLinha, xAntigo, yAntigo)
        }

        atualiza()
    })

    tabuleiro.push(local)
    tab.appendChild(btn)
}

barco.addEventListener('click', () => {
    const peaoAtual = jogadores[jogadorAtual]

    if (peaoAtual.y == 9) {
        alert('Você ganhou!')
        resetarJogo()
    } else {
        alert('Você deve estar na última linha para conseguir entrar no barco.')
        return
    }
})

window.addEventListener('load', () => {
    fetch('jogo.php')
        .then(res => res.json())
        .then(data => {
            if (!data) return

            jogadorAtual = data.jogadorAtual
            jogada = data.jogada

            data.jogadores.forEach((j, i) => {
                const jogador = jogadores[i]
                jogador.x = j.x
                jogador.y = j.y
                jogador.cela = j.cela
                jogador.element.classList.remove('atual')

                if (j.cela) {
                    prisao.appendChild(jogador.element)
                } else {
                    const celula = tabuleiro.find(c => c.x === j.x && c.y === j.y)
                    if (celula) celula.element.appendChild(jogador.element)
                }
            })

            data.guardas.forEach((g, i) => {
                const guarda = guardas[i]
                guarda.x = g.x
                guarda.y = g.y
                const celula = tabuleiro.find(c => c.x === g.x && c.y === g.y)
                if (celula) celula.element.appendChild(guarda.element)
            })
        })
})
