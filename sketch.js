let pac;
let ghosts = []; 
let foods = [];
let fallingNumbers = []; 
let expressaoAtual = ""; 
let correct;
let score = 0;
let level = 1;
let maxScore = 750; // 15 fases x 50 pontos

let estadoJogo = 0; 
let inputNome, btnIniciar;
let nomeAluno = "";
let ranking = []; 

function setup() {
  createCanvas(600, 600);
  
  carregarRanking(); 
  
  // Chuva de símbolos e números
  for (let i = 0; i < 30; i++) {
    fallingNumbers.push({
      x: random(width),
      y: random(height),
      vel: random(1, 3),
      val: random(['-1', 'x', '÷', '+3', '-2', '(-8)', '+'])
    });
  }
  
  inputNome = createInput('');
  inputNome.position(200, 310); 
  inputNome.size(200, 30);
  inputNome.style('font-size', '18px');
  inputNome.style('border-radius', '8px');
  inputNome.style('border', '2px solid #00BFFF');
  inputNome.style('text-align', 'center');
  
  btnIniciar = createButton('JOGAR!');
  btnIniciar.position(240, 360);
  btnIniciar.size(120, 40);
  btnIniciar.style('background-color', '#FF4500');
  btnIniciar.style('color', 'white');
  btnIniciar.style('font-size', '18px');
  btnIniciar.style('font-weight', 'bold');
  btnIniciar.style('border', '2px solid #FFF');
  btnIniciar.style('border-radius', '10px');
  btnIniciar.style('cursor', 'pointer');
  btnIniciar.mousePressed(prepararJogo);
}

function prepararJogo() {
  if (inputNome.value() !== "") {
    nomeAluno = inputNome.value();
  } else {
    nomeAluno = "Estudante";
  }
  
  inputNome.hide();
  btnIniciar.hide();
  
  score = 0;
  level = 1;
  estadoJogo = 1;
  
  pac = new Pacman();
  ghosts = [];
  ghosts.push(new Ghost(level)); 
  
  novaPergunta();
}

function draw() {
  desenharFundo();

  if (estadoJogo === 0) {
    desativarBrilho();
    fill(255, 200, 0);
    textSize(45);
    textAlign(CENTER);
    textStyle(BOLD);
    text("COME-COME", width / 2, 120);
    
    fill(0, 255, 255);
    textSize(35);
    text("DOS NEGATIVOS", width / 2, 160);
    
    fill(255);
    textSize(18);
    textStyle(NORMAL);
    text("Digite seu nome para ser o campeão:", width / 2, 280);

  } else if (estadoJogo === 1) {
    // HUD Superior
    desativarBrilho();
    fill(10, 20, 40, 230);
    stroke(0, 200, 255);
    strokeWeight(2);
    rect(0, 0, width, 65);
    noStroke();
    
    fill(255);
    textStyle(BOLD);
    
    // Diminui a fonte se a conta for daquelas gigantes (Fases avançadas)
    if (expressaoAtual.length > 20) textSize(18);
    else if (expressaoAtual.length > 15) textSize(22);
    else textSize(26);
    
    textAlign(CENTER);
    text(expressaoAtual + " = ?", width / 2, 45);

    textStyle(NORMAL);
    textSize(16);
    textAlign(LEFT);
    fill(0, 255, 255); 
    text("👤 " + nomeAluno + "  |  ⭐ Fase: " + level + "  |  🏆 " + score, 15, 25);

    // Movimenta Personagens
    pac.update();
    pac.show();

    for (let g of ghosts) {
      g.update();
      g.show();
      if (pac.hits(g)) {
        estadoJogo = 2; 
        salvarRanking();
      }
    }

    // Desenha as bolinhas
    for (let i = 0; i < foods.length; i++) {
      foods[i].show();
    }

    // Lógica de colisão exata
    for (let i = 0; i < foods.length; i++) {
      if (pac.eats(foods[i])) {
        if (foods[i].valor === correct) {
          score += 10;
          if (score >= maxScore) {
            estadoJogo = 3; 
            salvarRanking();
          } else {
            if (score >= level * 50) {
              level++;
              if (ghosts.length < 3) { // Máximo de 3 Fantasmas garantido
                 ghosts.push(new Ghost(level)); 
              } else {
                 for (let g of ghosts) {
                   g.vx *= 1.15; 
                   g.vy *= 1.15;
                 }
              }
            }
            novaPergunta(); 
          }
        } else {
          estadoJogo = 2; // Game Over
          salvarRanking();
        }
        break; 
      }
    }

  } else if (estadoJogo === 2 || estadoJogo === 3) {
    desativarBrilho();
    if (estadoJogo === 3) {
      fill(50, 255, 50); 
      textSize(40);
      textAlign(CENTER);
      textStyle(BOLD);
      text("🏆 ZEROU O JOGO! 🏆", width / 2, 90);
      
      fill(255);
      textSize(18);
      textStyle(NORMAL);
      text("Incrível, " + nomeAluno + "! Você dominou todas as operações!", width / 2, 130);
    } else {
      fill(255, 80, 80);
      textSize(40);
      textAlign(CENTER);
      textStyle(BOLD);
      text("FIM DE JOGO!", width / 2, 90);
      
      fill(255);
      textSize(18);
      textStyle(NORMAL);
      text("Lembre das regras de sinais, " + nomeAluno + "!", width / 2, 130);
    }
    
    fill(255, 200, 0);
    textSize(24);
    textStyle(BOLD);
    text("Pontuação Final: " + score, width / 2, 170);
    textStyle(NORMAL);
    
    desenharRanking();
    
    fill(200);
    textSize(16);
    text("Pressione ESPAÇO para jogar de novo", width / 2, height - 30);
  }
}

function ativarBrilho(cor, intensidade) {
  drawingContext.shadowBlur = intensidade;
  drawingContext.shadowColor = cor;
}

function desativarBrilho() {
  drawingContext.shadowBlur = 0;
}

function desenharFundo() {
  desativarBrilho(); 
  background(15, 25, 55); 
  
  noFill();
  stroke(0, 255, 255, 10); 
  strokeWeight(1);
  for(let i = 0; i < width; i += 40) {
    line(i, 0, i, height);
    line(0, i, width, i);
  }
  
  fill(0, 150, 255, 50); 
  noStroke();
  textSize(16);
  textStyle(BOLD);
  textAlign(CENTER);
  
  for (let fn of fallingNumbers) {
    text(fn.val, fn.x, fn.y);
    fn.y += fn.vel;
    if (fn.y > height + 20) {
      fn.y = -20;
      fn.x = random(width);
    }
  }
}

function desenharRanking() {
  desativarBrilho();
  fill(20, 30, 70, 230);
  stroke(0, 255, 255);
  strokeWeight(2);
  rect(150, 200, 300, 320, 15); 
  noStroke();
  
  fill(0, 255, 255);
  textSize(22);
  textAlign(CENTER);
  textStyle(BOLD);
  text("🌟 TOP CAMPEÕES 🌟", width / 2, 235);
  textStyle(NORMAL);
  
  textSize(18);
  textAlign(LEFT);
  for (let i = 0; i < ranking.length; i++) {
    if (ranking[i].nome === nomeAluno && ranking[i].score === score) fill(255, 255, 0); 
    else fill(255);
    
    let texto = (i + 1) + "º - " + ranking[i].nome;
    let textoPontos = ranking[i].score + " pts";
    
    text(texto, 170, 280 + (i * 45));
    textAlign(RIGHT);
    text(textoPontos, 430, 280 + (i * 45));
    textAlign(LEFT);
  }
}

function salvarRanking() {
  ranking.push({nome: nomeAluno, score: score});
  ranking.sort((a, b) => b.score - a.score);
  if (ranking.length > 5) ranking = ranking.slice(0, 5);
  try { localStorage.setItem('negativosRankingNovo', JSON.stringify(ranking)); } catch(e) { }
}

function carregarRanking() {
  try {
    let salvo = localStorage.getItem('negativosRankingNovo');
    if (salvo) ranking = JSON.parse(salvo);
  } catch(e) { }
}

function keyPressed() {
  if (estadoJogo === 1) {
    if (keyCode === UP_ARROW) pac.setDir(0, -1);
    else if (keyCode === DOWN_ARROW) pac.setDir(0, 1);
    else if (keyCode === LEFT_ARROW) pac.setDir(-1, 0);
    else if (keyCode === RIGHT_ARROW) pac.setDir(1, 0);
  } else if (key === ' ' && (estadoJogo === 2 || estadoJogo === 3)) {
    estadoJogo = 0;
    inputNome.show();
    inputNome.value(''); 
    btnIniciar.show();
  }
}

// === NOVO MOTOR MATEMÁTICO (Todas as operações presentes desde cedo) ===

function gerarContaMatematica(fase) {
  let exprJs = "";   
  let exprTela = ""; 
  let res = 0;

  // Dificuldade dos números cresce com as fases
  let limite = 4 + ceil(fase / 2);

  function sortearNum(min, max, obrigaNegativo) {
    let n;
    do {
      n = floor(random(min, max + 1));
      if (obrigaNegativo && n > 0) n = -n; 
    } while (n === 0);
    return n;
  }

  function formatar(n) { return n < 0 ? `(${n})` : `${n}`; }

  if (fase <= 4) {
    // Fases 1 a 4: Contas de 2 termos (Mistura +, -, *, ÷)
    let tipoOp = random(['soma_sub', 'mult_div']);
    
    if (tipoOp === 'soma_sub') {
      let a = sortearNum(-limite, limite, true); 
      let b = sortearNum(-limite, limite, false);
      let op = random(['+', '-']);
      exprJs = `${formatar(a)} ${op} ${formatar(b)}`;
    } else {
      if (random() > 0.5) { 
        // Multiplicação
        let a = sortearNum(-limite, limite, false);
        let b = sortearNum(-limite, limite, true);
        exprJs = `${formatar(a)} * ${formatar(b)}`;
      } else { 
        // Divisão (Divisão exata)
        let divisor = sortearNum(-limite, limite, false);
        let quociente = sortearNum(-limite, limite, true);
        let dividendo = divisor * quociente;
        exprJs = `${formatar(dividendo)} / ${formatar(divisor)}`;
      }
    }
    
  } else if (fase <= 9) {
    // Fases 5 a 9: Contas de 3 termos (Mistura todas as operações)
    let tipo = floor(random(3)); // 0, 1 ou 2
    
    if (tipo === 0) { 
      // Ex: -3 + (-2) - 5
      let a = sortearNum(-limite, limite, true);
      let b = sortearNum(-limite, limite, false);
      let c = sortearNum(-limite, limite, false);
      exprJs = `${formatar(a)} ${random(['+', '-'])} ${formatar(b)} ${random(['+', '-'])} ${formatar(c)}`;
    } else if (tipo === 1) { 
      // Ex: -3 * (-2) + 5
      let a = sortearNum(-limite, limite, false);
      let b = sortearNum(-limite, limite, true);
      let c = sortearNum(-limite, limite, false);
      exprJs = `${formatar(a)} * ${formatar(b)} ${random(['+', '-'])} ${formatar(c)}`;
    } else { 
      // Ex: -12 / 3 - (-2)
      let divisor = sortearNum(-limite, limite, false);
      let quociente = sortearNum(-limite, limite, true);
      let dividendo = divisor * quociente;
      let c = sortearNum(-limite, limite, false);
      if (random() > 0.5) exprJs = `${formatar(dividendo)} / ${formatar(divisor)} ${random(['+', '-'])} ${formatar(c)}`;
      else exprJs = `${formatar(c)} ${random(['+', '-'])} ${formatar(dividendo)} / ${formatar(divisor)}`;
    }
    
  } else if (fase <= 13) {
    // Fases 10 a 13: Contas de 4 termos (Duas operações fortes ou muita soma)
    let tipo = floor(random(2));
    
    if (tipo === 0) { 
      // Ex: -2 * 3 + (-4) * (-2)
      let a = sortearNum(-limite, limite, false);
      let b = sortearNum(-limite, limite, true);
      let c = sortearNum(-limite, limite, false);
      let d = sortearNum(-limite, limite, true);
      exprJs = `${formatar(a)} * ${formatar(b)} ${random(['+', '-'])} ${formatar(c)} * ${formatar(d)}`;
    } else { 
      // Ex: -10 / 2 - 3 + (-4)
      let divisor = sortearNum(-limite, limite, false);
      let quociente = sortearNum(-limite, limite, true);
      let dividendo = divisor * quociente;
      let c = sortearNum(-limite, limite, false);
      let d = sortearNum(-limite, limite, true);
      exprJs = `${formatar(dividendo)} / ${formatar(divisor)} ${random(['+', '-'])} ${formatar(c)} ${random(['+', '-'])} ${formatar(d)}`;
    }
    
  } else {
    // Fases 14 e 15: O CHEFÃO FINAL (Mistura total Mult + Div + Soma/Sub)
    let a = sortearNum(-limite, limite, false);
    let b = sortearNum(-limite, limite, true);
    
    let divisor = sortearNum(-limite, limite, false);
    let quociente = sortearNum(-limite, limite, true);
    let dividendo = divisor * quociente;
    
    let opCentral = random(['+', '-']);
    
    exprJs = `${formatar(a)} * ${formatar(b)} ${opCentral} ${formatar(dividendo)} / ${formatar(divisor)}`;
  }

  // O JavaScript calcula a expressão matematicamente e garante 100% de precisão (respeitando a regra de sinais e parênteses)
  res = eval(exprJs);
  
  // Troca os símbolos da programação para os símbolos de escola
  exprTela = exprJs.replace(/\*/g, 'x').replace(/\//g, '÷');

  return { textoTela: exprTela, resultado: res };
}

function novaPergunta() {
  let conta = gerarContaMatematica(level);
  expressaoAtual = conta.textoTela;
  correct = conta.resultado;
  
  foods = [];
  let posicoes = [];
  
  while (posicoes.length < 4) {
    let rx = random(60, width - 60);
    let ry = random(130, height - 60);
    
    if (dist(rx, ry, width / 2, height / 2 + 30) < 140) continue;
    
    let sobreposto = false;
    for (let p of posicoes) {
      if (dist(rx, ry, p.x, p.y) < 100) { sobreposto = true; break; }
    }
    if (!sobreposto) posicoes.push(createVector(rx, ry));
  }
  
  let indiceCerta = floor(random(0, 4));
  let valoresEscolhidos = [correct]; 

  for (let i = 0; i < 4; i++) {
    if (i === indiceCerta) {
      foods.push(new Food(posicoes[i].x, posicoes[i].y, correct)); 
    } else {
      let errada = correct;
      while (valoresEscolhidos.includes(errada)) {
        let tipoErro = floor(random(3));
        
        if (tipoErro === 0 && correct !== 0 && !valoresEscolhidos.includes(-correct)) {
          errada = -correct; // Erro clássico de sinal
        } else if (tipoErro === 1) {
          errada = correct + floor(random([-2, -1, 1, 2])) * 2; // Erro clássico de cálculo
        } else {
          errada = correct + floor(random(-15, 16)); 
        }
      }
      valoresEscolhidos.push(errada);
      foods.push(new Food(posicoes[i].x, posicoes[i].y, errada));
    }
  }
  
  pac.x = width / 2;
  pac.y = height / 2 + 30;
  pac.vx = 0;
  pac.vy = 0;
}

// ================= CLASSES DOS PERSONAGENS ================= 

class Pacman {
  constructor() {
    this.x = width / 2;
    this.y = height / 2 + 30;
    this.vx = 0;
    this.vy = 0;
    this.raio = 22; 
    this.speed = 4.5; 
  }
  setDir(x, y) {
    this.vx = x * this.speed;
    this.vy = y * this.speed;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.x = constrain(this.x, this.raio, width - this.raio);
    this.y = constrain(this.y, 70 + this.raio, height - this.raio);
  }
  show() {
    ativarBrilho(color(255, 255, 0), 20); 
    fill(255, 255, 0);
    noStroke();
    
    push();
    translate(this.x, this.y);
    if (this.vx > 0) rotate(0); 
    else if (this.vx < 0) rotate(PI); 
    else if (this.vy > 0) rotate(HALF_PI); 
    else if (this.vy < 0) rotate(-HALF_PI); 
    
    let mouthAngle = abs(sin(frameCount * 0.2)) * 0.6;
    arc(0, 0, this.raio * 2, this.raio * 2, mouthAngle, PI * 2 - mouthAngle, PIE);
    
    desativarBrilho();
    fill(0); 
    ellipse(-this.raio/4, -this.raio/2, this.raio/3);
    fill(255);
    ellipse(-this.raio/4 + 2, -this.raio/2 - 2, 4, 4); 
    pop();
  }
  eats(food) {
    return dist(this.x, this.y, food.x, food.y) < (this.raio + food.raio - 14); 
  }
  hits(ghost) {
    return dist(this.x, this.y, ghost.x, ghost.y) < (this.raio + ghost.raio - 10); 
  }
}

class Ghost {
  constructor(faseAtual) {
    this.x = random([50, width-50]); 
    this.y = random(130, height-100);
    let velBase = 2.0 + (min(faseAtual, 6) * 0.3); 
    this.vx = random([-velBase, velBase]); 
    this.vy = random([-velBase, velBase]);
    this.raio = 20; 
    
    let cores = [color(255, 0, 100), color(0, 255, 200), color(150, 0, 255), color(255, 150, 0)];
    this.cor = random(cores);
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < this.raio || this.x > width - this.raio) this.vx *= -1;
    if (this.y < 70 + this.raio || this.y > height - this.raio) this.vy *= -1;
  }
  show() {
    let intensidade = 25 + 5 * sin(frameCount * 0.1);
    ativarBrilho(this.cor, intensidade);
    fill(this.cor);
    noStroke();
    
    arc(this.x, this.y, this.raio * 2, this.raio * 2, PI, 0);
    rect(this.x - this.raio, this.y, this.raio * 2, this.raio);
    
    let curvinha = this.raio / 3;
    ellipse(this.x - this.raio + curvinha, this.y + this.raio, curvinha * 2);
    ellipse(this.x, this.y + this.raio, curvinha * 2);
    ellipse(this.x + this.raio - curvinha, this.y + this.raio, curvinha * 2);
    
    desativarBrilho();
    fill(255);
    ellipse(this.x - 7, this.y - 2, 12, 14);
    ellipse(this.x + 7, this.y - 2, 12, 14);
    
    fill(0, 0, 150); 
    let lookX = (this.vx > 0) ? 2 : -2;
    ellipse(this.x - 7 + lookX, this.y - 2, 6, 6);
    ellipse(this.x + 7 + lookX, this.y - 2, 6, 6);
  }
}

class Food {
  constructor(x, y, valor) {
    this.x = x;
    this.y = y;
    this.valor = valor;
    this.raio = 22; 
    this.offsetAnimacao = random(100); 
  }
  show() {
    let pulso = sin(frameCount * 0.1 + this.offsetAnimacao) * 3;
    let raioAtual = this.raio + pulso;

    let intensidade = 20 + 10 * sin(frameCount * 0.1 + this.offsetAnimacao);
    ativarBrilho(color(50, 255, 50), intensidade);
    
    fill(0, 200, 100, 180); 
    ellipse(this.x, this.y, raioAtual * 2.2); 
    
    fill(0, 255, 100);
    ellipse(this.x, this.y, raioAtual * 1.8); 
    
    desativarBrilho();
    fill(0); 
    textStyle(BOLD);
    textSize(20); 
    textAlign(CENTER, CENTER);
    text(this.valor, this.x, this.y);
    textStyle(NORMAL);
  }
}
