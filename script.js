const WHATSAPP_NUMBER = "5547988859411";

const speaker = document.getElementById("speaker");
const textElement = document.getElementById("text");
const choicesElement = document.getElementById("choices");
const resultCard = document.getElementById("resultCard");
const resultMessage = document.getElementById("resultMessage");
const copyButton = document.getElementById("copyButton");
const whatsappButton = document.getElementById("whatsappButton");

let typing = false;
let currentScene = "inicio";

const state = {
  rota: "",
  data: "",
  resultado: ""
};

const scenes = {
  inicio: {
    speaker: "Narrador",
    text: "Você achou um quadro de missões no caminho.\n\nEntre missões de caçar slime e buscar pão, uma parece suspeitamente específica.",
    choices: [
      { text: "Ler a quest suspeita", next: "missao" }
    ]
  },

  missao: {
    speaker: "Quadro de Missões",
    text: "QUEST DISPONÍVEL\n\nProcura-se aventureira para uma missão incomum.\n\nRecompensa: boa companhia.\nRisco: piadas ruins.",
    choices: [
      { text: "Aceitar sem ler os termos", next: "aceitou" },
      { text: "Não aceitar, sou difícil", next: "recusou" }
    ]
  },

  recusou: {
    speaker: "Narrador",
    text: "Você tenta recusar com classe.\n\nO quadro não parece ofendido, mas a curiosidade ganhou +3 de força.",
    choices: [
      { text: "Tá, deixa eu ver os detalhes", next: "aceitou" },
      { text: "Não mesmo, hoje não NPC", next: "finalRecusa", set: { resultado: "recusou" } }
    ]
  },

  finalRecusa: {
    speaker: "Final Alternativo",
    text: "FINAL: Aventureira misteriosa demais.\n\nTudo bem. O NPC respeita a escolha e guarda a espada dramática.",
    choices: [],
    result: true
  },

  aceitou: {
    speaker: "Aventureiro",
    text: "Boa!\n\nA missão é simples: sair para conversar, rir um pouco e testar se a química do chat funciona no modo presencial.",
    choices: [
      { text: "Ok, isso parece seguro", next: "rotas" },
      { text: "Suspeito, mas continue", next: "rotas" }
    ]
  },

  rotas: {
    speaker: "Aventureiro",
    text: "Toda boa aventura precisa de uma rota.\n\nEscolha com sabedoria. Ou com fome. Também funciona.",
    choices: [
      { text: "☕ Café + Cinema", next: "cafeCinema", set: { rota: "Café + Cinema" } },
      { text: "🍔 Barzinho + Lanche", next: "barzinhoLanche", set: { rota: "Barzinho + Lanche" } }
    ]
  },

  cafeCinema: {
    speaker: "Sistema",
    text: "ROTA ESCOLHIDA:\nCafé + Cinema.\n\nBônus: +5 conversa antes do filme.\nRisco: escolher filme ruim.",
    choices: [
      { text: "Confirmar essa rota", next: "data" },
      { text: "Pensando bem, quero a outra", next: "rotas" }
    ]
  },

  barzinhoLanche: {
    speaker: "Sistema",
    text: "ROTA ESCOLHIDA:\nBarzinho + Lanche.\n\nBônus: +5 clima leve.\nRisco: pedir batata e não querer dividir.",
    choices: [
      { text: "Confirmar essa rota", next: "data" },
      { text: "Pensando bem, quero a outra", next: "rotas" }
    ]
  },

  data: {
    speaker: "Aventureiro",
    text: "Agora falta escolher quando a missão começa.\n\nO horário já está definido: 20:30.",
    choices: [
      { text: "10/07/2026 às 20:30", next: "revelacao1", set: { data: "10/07/2026 às 20:30" } },
      { text: "11/07/2026 às 20:30", next: "revelacao1", set: { data: "11/07/2026 às 20:30" } }
    ]
  },

  revelacao1: {
    speaker: "Aventureiro",
    text: "Existe apenas mais uma coisa que preciso revelar...",
    choices: [
      { text: "Continuar", next: "revelacao2" }
    ]
  },

  revelacao2: {
    speaker: "Aventureiro",
    text: "Na verdade...\n\nessa missão era um convite para sair.",
    choices: [
      { text: "Plot twist aceito", next: "final" },
      { text: "Eu meio que já suspeitava", next: "final" }
    ]
  },

  final: {
    speaker: "Sistema",
    text: "QUEST ATUALIZADA\n\nObjetivo: marcar um encontro.\nStatus: em andamento.",
    choices: [
      { text: "Missão aceita", next: "aceitaFinal", set: { resultado: "aceitou" } },
      { text: "Preciso consultar minha agenda", next: "agenda", set: { resultado: "agenda" } },
      { text: "Vou recusar a missão", next: "recusaEducada", set: { resultado: "recusou" } }
    ]
  },

  aceitaFinal: {
    speaker: "Sistema",
    text: "MISSÃO ACEITA!\n\nAgora é só enviar a resposta para o NPC não ficar em modo espera eterno.",
    choices: [],
    result: true
  },

  agenda: {
    speaker: "Sistema",
    text: "Sem problemas.\n\nA missão ficará salva no diário até a aventureira consultar a agenda. O NPC aguardará sem mandar spam.",
    choices: [],
    result: true
  },

  recusaEducada: {
    speaker: "Sistema",
    text: "MISSÃO RECUSADA.\n\nTudo bem. O NPC recebeu dano emocional leve, mas vai sobreviver.",
    choices: [],
    result: true
  }
};

function showScene(sceneKey) {
  currentScene = sceneKey;
  const scene = scenes[sceneKey];

  speaker.textContent = scene.speaker;
  choicesElement.innerHTML = "";
  resultCard.classList.add("hidden");

  typeText(scene.text, () => {
    if (scene.result) {
      showResult();
      return;
    }

    scene.choices.forEach(choice => {
      const button = document.createElement("button");
      button.textContent = choice.text;
      button.onclick = () => {
        if (typing) return;

        if (choice.set) {
          Object.assign(state, choice.set);
        }

        showScene(choice.next);
      };
      choicesElement.appendChild(button);
    });
  });
}

function typeText(text, callback) {
  typing = true;
  textElement.textContent = "";
  let index = 0;

  const interval = setInterval(() => {
    textElement.textContent += text[index];
    index++;

    if (index >= text.length) {
      clearInterval(interval);
      typing = false;
      callback();
    }
  }, 20);
}

function buildMessage() {
  const rota = state.rota || "não escolhida";
  const data = state.data || "não escolhida";

  if (state.resultado === "aceitou") {
    return `🎮 Missão aceita!\n\nRota escolhida: ${rota}\nData escolhida: ${data}\n\nA aventureira aceita participar da missão 😄`;
  }

  if (state.resultado === "agenda") {
    return `🎮 Atualização da quest\n\nA aventureira precisa consultar a agenda antes de confirmar.\n\nRota que chamou atenção: ${rota}\nData sugerida: ${data}\n\nRetornarei em breve 😄`;
  }

  return `🎮 Resultado da quest\n\nA aventureira decidiu não aceitar a missão.\n\nMas o NPC sobreviveu e respeitou a escolha 😄`;
}

function showResult() {
  const message = buildMessage();

  resultMessage.value = message;
  whatsappButton.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  resultCard.classList.remove("hidden");
}

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(resultMessage.value);
    copyButton.textContent = "Copiado!";
    setTimeout(() => copyButton.textContent = "Copiar resposta", 1500);
  } catch (error) {
    resultMessage.select();
    document.execCommand("copy");
    copyButton.textContent = "Copiado!";
    setTimeout(() => copyButton.textContent = "Copiar resposta", 1500);
  }
});

showScene(currentScene);
