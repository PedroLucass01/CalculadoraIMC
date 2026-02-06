const formatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

const form = document.getElementById('simulador-form');
const resultadoFinal = document.getElementById('resultado-final');
const resultadoInvestido = document.getElementById('resultado-investido');
const resultadoRendimento = document.getElementById('resultado-rendimento');
const barraMeta = document.getElementById('barra-meta');
const textoMeta = document.getElementById('texto-meta');
const timeline = document.getElementById('timeline');
const patrimonioAtual = document.getElementById('patrimonio-atual');
const metaAlcancada = document.getElementById('meta-alcancada');
const proximoAporte = document.getElementById('proximo-aporte');

const sliders = {
  rendaFixa: document.getElementById('renda-fixa'),
  fiis: document.getElementById('fiis'),
  acoes: document.getElementById('acoes'),
};

const distribution = {
  rendaFixa: document.getElementById('renda-fixa-percent'),
  fiis: document.getElementById('fiis-percent'),
  acoes: document.getElementById('acoes-percent'),
  alerta: document.getElementById('distribuicao-alerta'),
  donut: {
    rendaFixa: document.getElementById('slice-renda-fixa'),
    fiis: document.getElementById('slice-fiis'),
    acoes: document.getElementById('slice-acoes'),
  },
};

function calcularSimulacao({ valorInicial, aporteMensal, rentabilidade, prazo }) {
  const meses = prazo * 12;
  const taxaMensal = Math.pow(1 + rentabilidade / 100, 1 / 12) - 1;

  let saldo = valorInicial;
  const historico = [];

  for (let mes = 1; mes <= meses; mes += 1) {
    saldo = saldo * (1 + taxaMensal) + aporteMensal;
    if (mes % 12 === 0) {
      historico.push({
        ano: mes / 12,
        saldo,
      });
    }
  }

  const totalInvestido = valorInicial + aporteMensal * meses;
  const rendimento = saldo - totalInvestido;

  return { saldo, totalInvestido, rendimento, historico };
}

function atualizarTimeline(historico) {
  timeline.innerHTML = '';
  historico.forEach(({ ano, saldo }) => {
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `<span>Ano ${ano}</span><strong>${formatter.format(saldo)}</strong>`;
    timeline.appendChild(item);
  });
}

function atualizarResumo({ saldo, aporteMensal, meta }) {
  patrimonioAtual.textContent = formatter.format(saldo * 0.4);
  proximoAporte.textContent = formatter.format(aporteMensal);
  const progresso = meta > 0 ? Math.min((saldo / meta) * 100, 100) : 0;
  metaAlcancada.textContent = `${progresso.toFixed(0)}%`;
}

function atualizarSimulacao(event) {
  event.preventDefault();

  const valorInicial = Number(document.getElementById('valor-inicial').value);
  const aporteMensal = Number(document.getElementById('aporte-mensal').value);
  const rentabilidade = Number(document.getElementById('rentabilidade').value);
  const prazo = Number(document.getElementById('prazo').value);
  const meta = Number(document.getElementById('meta').value);

  const { saldo, totalInvestido, rendimento, historico } = calcularSimulacao({
    valorInicial,
    aporteMensal,
    rentabilidade,
    prazo,
  });

  resultadoFinal.textContent = formatter.format(saldo);
  resultadoInvestido.textContent = formatter.format(totalInvestido);
  resultadoRendimento.textContent = formatter.format(rendimento);

  const progresso = meta > 0 ? Math.min((saldo / meta) * 100, 100) : 0;
  barraMeta.style.width = `${progresso}%`;
  textoMeta.textContent = meta
    ? `Você atingiu ${progresso.toFixed(1)}% da meta de ${formatter.format(meta)}.`
    : 'Defina uma meta para acompanhar seu progresso.';

  atualizarTimeline(historico);
  atualizarResumo({ saldo, aporteMensal, meta });
}

function atualizarDistribuicao() {
  const rendaFixa = Number(sliders.rendaFixa.value);
  const fiis = Number(sliders.fiis.value);
  const acoes = Number(sliders.acoes.value);
  const total = rendaFixa + fiis + acoes;

  distribution.rendaFixa.textContent = `${rendaFixa}%`;
  distribution.fiis.textContent = `${fiis}%`;
  distribution.acoes.textContent = `${acoes}%`;

  if (total !== 100) {
    distribution.alerta.textContent = `Ajuste os controles para fechar 100%. Agora: ${total}%.`;
    distribution.alerta.style.color = '#ef4444';
  } else {
    distribution.alerta.textContent = 'Distribuição equilibrada!';
    distribution.alerta.style.color = '#16a34a';
  }

  const rendaFim = (rendaFixa / 100) * 360;
  const fiisFim = rendaFim + (fiis / 100) * 360;
  const acoesFim = fiisFim + (acoes / 100) * 360;

  const gradient = `conic-gradient(
    #3d5afe 0deg,
    #3d5afe ${rendaFim}deg,
    #a5b4fc ${rendaFim}deg,
    #a5b4fc ${fiisFim}deg,
    #fbbf24 ${fiisFim}deg,
    #fbbf24 ${acoesFim}deg
  )`;

  document.querySelector('.donut').style.background = gradient;
}

form.addEventListener('submit', atualizarSimulacao);

Object.values(sliders).forEach((slider) => {
  slider.addEventListener('input', atualizarDistribuicao);
});

atualizarDistribuicao();
form.dispatchEvent(new Event('submit'));
