
// ==========================================
// ESCAPE ROOM - ESP32
// ==========================================

// Botoes
const int btn_preto = 18;
const int btn_branco = 19;
const int btn_cinza = 21;

const int btn_vermelho = 13;
const int btn_amarelo = 12;
const int btn_azul = 14;
const int btn_verde = 27;

// Buzzer
const int buzzer = 22;

// Configuracao dos botoes
struct Botao {
  int pino;
  const char* nome;
  bool ultimaLeitura;
  bool estadoEstavel;
  unsigned long ultimaMudanca;
};

Botao botoes[] = {
  {btn_preto, "PRETO", HIGH, HIGH, 0},
  {btn_branco, "BRANCO", HIGH, HIGH, 0},
  {btn_cinza, "CINZA", HIGH, HIGH, 0},
  {btn_vermelho, "VERMELHO", HIGH, HIGH, 0},
  {btn_amarelo, "AMARELO", HIGH, HIGH, 0},
  {btn_azul, "AZUL", HIGH, HIGH, 0},
  {btn_verde, "VERDE", HIGH, HIGH, 0}
};

const int TOTAL_BOTOES = sizeof(botoes) / sizeof(botoes[0]);
const unsigned long DEBOUNCE = 40;

// Buffer para receber comandos do site
char comando[40];
byte indiceComando = 0;

// ==========================================
// CONFIGURACAO INICIAL
// ==========================================

void setup() {
  Serial.begin(115200);

  pinMode(buzzer, OUTPUT);

  for (int i = 0; i < TOTAL_BOTOES; i++) {
    pinMode(botoes[i].pino, INPUT_PULLUP);

    bool leitura = digitalRead(botoes[i].pino);

    botoes[i].ultimaLeitura = leitura;
    botoes[i].estadoEstavel = leitura;
  }

  Serial.println("READY");

  tone(buzzer, 1000, 100);
}

// ==========================================
// ENVIA EVENTO DO BOTAO PARA O SITE
// ==========================================

void enviarBotao(const char* cor) {
  Serial.print("BTN:");
  Serial.println(cor);

  // Feedback sonoro curto ao pressionar
  tone(buzzer, 1100, 45);
}

// ==========================================
// RECEBE COMANDOS DO SITE
// ==========================================

void receberComando(char* texto) {

  if (strcmp(texto, "STOP") == 0) {
    noTone(buzzer);
    return;
  }

  int frequencia;
  int duracao;

  if (sscanf(texto, "BEEP:%d:%d", &frequencia, &duracao) == 2) {

    // Limites de seguranca
    frequencia = constrain(frequencia, 100, 5000);
    duracao = constrain(duracao, 10, 2000);

    tone(buzzer, frequencia, duracao);
  }
}

// ==========================================
// LEITURA SERIAL
// ==========================================

void lerSerial() {
  while (Serial.available() > 0) {

    char caractere = Serial.read();

    if (caractere == '\n') {
      comando[indiceComando] = '\0';

      receberComando(comando);

      indiceComando = 0;
    }
    else if (caractere != '\r') {

      if (indiceComando < sizeof(comando) - 1) {
        comando[indiceComando++] = caractere;
      }
      else {
        indiceComando = 0;
      }
    }
  }
}

// ==========================================
// LEITURA DOS BOTOES COM DEBOUNCE
// ==========================================

void lerBotoes() {
  unsigned long agora = millis();

  for (int i = 0; i < TOTAL_BOTOES; i++) {

    bool leitura = digitalRead(botoes[i].pino);

    if (leitura != botoes[i].ultimaLeitura) {
      botoes[i].ultimaLeitura = leitura;
      botoes[i].ultimaMudanca = agora;
    }

    if (agora - botoes[i].ultimaMudanca >= DEBOUNCE &&
        leitura != botoes[i].estadoEstavel) {

      botoes[i].estadoEstavel = leitura;

      // INPUT_PULLUP: LOW significa pressionado
      if (botoes[i].estadoEstavel == LOW) {
        enviarBotao(botoes[i].nome);
      }
    }
  }
}

// ==========================================
// LOOP PRINCIPAL
// ==========================================

void loop() {
  lerBotoes();
  lerSerial();
}
