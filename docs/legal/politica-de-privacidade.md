<!--
  FONTE DA PÁGINA /privacidade/ — este arquivo é renderizado no build pela rota
  app/(legal)/privacidade/page.tsx. Editar aqui muda o site no próximo deploy.
  Sintaxe aceita: "# " título, "## " seção numerada (entra no sumário), "### "
  subtítulo, parágrafos, listas "- ", tabelas "| a | b |", destaque "> ",
  **negrito**, *itálico*, [texto](link). Comentários como este não aparecem.
  Lacunas a preencher: [PREENCHER: ...] — aparecem destacadas em amarelo na página.
-->

# Política de Privacidade da secretarIA

Última atualização: 16 de dezembro de 2026

**Serviço:** secretarIA · **Empresa responsável:** Brain LMTD (razão social BRAIN AI INOVA SIMPLES (I.S.), CNPJ 66.977.878/0001-90) · **Contato de privacidade:** [brain.lmtd@gmail.com](mailto:brain.lmtd@gmail.com)

Esta Política explica como são tratados os dados pessoais na **secretarIA**, a secretária virtual que atende pacientes e organiza agendamentos em nome de clínicas e profissionais de saúde. Ela foi escrita para pacientes, para as clínicas e suas equipes e para quem visita o site da secretarIA, e segue a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018, "LGPD") e o Marco Civil da Internet (Lei nº 12.965/2014).

> **Resumo**
>
> - A **clínica** com quem você conversa é a **controladora** dos dados do seu atendimento. A **Brain**, que fornece a secretarIA, trata esses dados **em nome da clínica**, como operadora.
> - Os dados são usados para atender você: marcar, remarcar e cancelar consultas, enviar confirmações e lembretes e passar a conversa para a equipe da clínica. **Não vendemos dados, não os usamos para publicidade e não treinamos inteligência artificial com as suas conversas.**
> - Para entender mensagens escritas livremente, o texto da conversa é processado por um provedor de inteligência artificial nos Estados Unidos. **Antes do envio, seu nome, e-mail e telefone são trocados por códigos**; o restante do texto, inclusive o que você contar sobre a sua saúde, segue como foi escrito.
> - Alguns fornecedores ficam fora do Brasil (inteligência artificial, agenda, armazenamento de arquivos e pagamentos). A seção 7 diz quais.
> - Você pode pedir acesso, correção, exclusão e exercer outros direitos, junto à clínica ou à Brain (seção 11).

## Uso de dados do Google

A secretarIA, fornecida pela Brain LMTD, se conecta ao **Google Agenda** da clínica ou do profissional de saúde. A conexão é opcional e só acontece depois que uma pessoa autorizada a permite na tela de consentimento do Google.

### Permissões pedidas

| Permissão (escopo) | O que alcança | Para quê |
|---|---|---|
| `https://www.googleapis.com/auth/calendar.events` | Eventos das agendas da conta conectada | Consultar horários livres e ocupados e criar, remarcar e cancelar os eventos das consultas. É o menor acesso que permite ler a disponibilidade e gravar na agenda que a clínica já usa |
| `https://www.googleapis.com/auth/calendar.app.created` | Somente as agendas secundárias criadas pela própria secretarIA e os eventos dentro delas | Criar uma agenda separada para as consultas, quando a clínica prefere não misturá-las com a agenda pessoal de um profissional |

Não pedimos acesso a contatos, e-mails, arquivos nem a outros dados da conta Google.

### Quais dados lemos

- o início e o fim dos eventos da agenda conectada, para saber quais horários estão livres ou ocupados;
- o título e a descrição dos eventos, para mostrar a agenda à equipe da própria clínica no Console e para manter as anotações das consultas. Ao paciente e à inteligência artificial não são informados título, descrição ou participantes de compromissos de outras pessoas.

### Para que usamos

Somente para as funções de agendamento que o usuário vê: **oferecer horários livres e criar, remarcar e cancelar consultas** (e, com isso, confirmar e lembrar o paciente).

### Onde guardamos

Nos servidores da plataforma, no Brasil (Hostinger, São Paulo):

- o token de atualização fornecido pelo Google, **criptografado**. Os tokens de acesso de curta duração não são armazenados;
- para as consultas marcadas pela secretarIA ou pela equipe, o identificador e o link do evento, o tipo de consulta, o horário e o telefone do paciente.

Não mantemos cópia da agenda: os demais eventos são lidos no momento do uso.

### Por quanto tempo

- O token fica guardado enquanto a integração estiver conectada. **Ao desconectar, ele é excluído imediatamente.**
- Os registros das consultas ficam enquanto a clínica usar a secretarIA ou até que ela peça a eliminação.
- Os eventos já criados continuam na agenda do Google, que é da clínica.

### Com quem compartilhamos

Com **ninguém**, exceto os prestadores essenciais de infraestrutura que fazem o serviço funcionar, e apenas no necessário:

- **Hostinger**: hospedagem dos servidores e bancos de dados;
- **Anthropic**: quando o paciente escreve livremente, a inteligência artificial pode receber os horários livres ou ocupados e os dados da consulta do próprio paciente, para redigir a resposta. Os dados não são usados para treinar modelos.

Fora isso, só transferimos esses dados para cumprir a lei, proteger a segurança ou em caso de fusão ou aquisição.

### O que não fazemos

- **Não vendemos** dados do Google.
- **Não usamos** dados do Google para publicidade, nem para criar perfis ou bancos de dados para outros fins.
- **Não treinamos** modelos de inteligência artificial ou de aprendizado de máquina com dados do Google, nem os usamos para desenvolvê-los ou melhorá-los.
- Pessoas da nossa equipe só leem esses dados com o consentimento do usuário, para investigar abuso ou incidente de segurança, para cumprir a lei ou de forma agregada e anonimizada.

### Como revogar o acesso

- No portal da clínica (Console), em Configurações, pelo botão **Desconectar** da seção do Google Agenda;
- ou na sua conta Google, em [myaccount.google.com/permissions](https://myaccount.google.com/permissions).

### Como pedir a exclusão dos dados

Escreva para [brain.lmtd@gmail.com](mailto:brain.lmtd@gmail.com) pedindo a exclusão dos dados do Google. Confirmamos a identidade de quem pede e respondemos em até 15 dias. Pacientes também podem fazer o pedido à clínica (seção 11).

### Uso Limitado

secretarIA's use and transfer to any other app of information received from Google APIs will adhere to the Google API Services User Data Policy, including the Limited Use requirements.

Em português: o uso e a transferência, para qualquer outro aplicativo, das informações recebidas das APIs do Google pela secretarIA seguem a [Política de Dados do Usuário dos Serviços de API do Google](https://developers.google.com/terms/api-services-user-data-policy), incluindo os requisitos de Uso Limitado.

## Google user data (English version)

**Service:** secretarIA · **Company:** Brain LMTD (registered name BRAIN AI INOVA SIMPLES (I.S.), Brazil) · **Contact:** [brain.lmtd@gmail.com](mailto:brain.lmtd@gmail.com)

secretarIA is a virtual assistant that books appointments for health clinics. A clinic or health professional may optionally connect their **Google Calendar** through Google's consent screen.

### Scopes we request

- `https://www.googleapis.com/auth/calendar.events`: read availability and create, reschedule and cancel appointment events on the connected calendars;
- `https://www.googleapis.com/auth/calendar.app.created`: create and manage a separate secondary calendar created by secretarIA itself, and the events in it.

We do not request access to contacts, email, files or any other Google account data.

### Data we read

The start and end times of events, to know which times are free or busy, and event titles and descriptions, to show the calendar to the clinic's own staff and keep appointment notes. Titles, descriptions and attendees of other people's events are never disclosed to patients or to the AI model.

### How we use it

Only for the user-facing scheduling features: offering free times and creating, rescheduling and cancelling appointments, including confirmations and reminders.

### Where we store it and for how long

On our servers in Brazil (Hostinger, São Paulo). We store the Google refresh token, encrypted, and, for appointments booked through secretarIA, the event ID and link, appointment type, time and patient phone number. We do not keep a copy of the calendar. The token is deleted immediately on disconnection. Appointment records are kept while the clinic uses secretarIA or until it asks for deletion. Events already created remain on the clinic's Google Calendar.

### Who we share it with

No one, except essential infrastructure providers, and only as needed: Hostinger (hosting) and Anthropic (the AI model may receive free or busy times and the patient's own appointment details to write a reply; it does not train on this data). Otherwise, data is transferred only to comply with the law, for security reasons or in a merger or acquisition.

### What we never do

We do not sell Google user data. We do not use it for advertising. We do not use it to develop, improve or train AI or machine learning models. Our staff only read it with the user's consent, for security or abuse investigations, to comply with the law, or in aggregated and anonymised form.

### Revoking access and requesting deletion

Disconnect in the clinic portal (Settings, Google Calendar, "Desconectar") or at [myaccount.google.com/permissions](https://myaccount.google.com/permissions). To have your data deleted, email [brain.lmtd@gmail.com](mailto:brain.lmtd@gmail.com); we verify your identity and reply within 15 days.

### Limited Use

secretarIA's use and transfer to any other app of information received from Google APIs will adhere to the Google API Services User Data Policy, including the Limited Use requirements. See the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy).

## 1. Sobre esta Política

**1.1.** Esta Política vale para os dados pessoais tratados na secretarIA: no atendimento aos pacientes pelo Portal do Paciente, na Conta do Portal, no uso do Console pelas clínicas e no site da secretarIA. Os termos com inicial maiúscula têm o significado dado nos [Termos de Uso](/termos/).

**1.2.** Ela não cobre o tratamento que a clínica faz fora da secretarIA, como o prontuário, o atendimento presencial ou outros canais da clínica, que segue a política de privacidade da própria clínica. Também não cobre serviços de terceiros que você use diretamente, como a sua conta Google ou o seu provedor de e-mail, que têm políticas próprias. O PreCheck, outro produto da Brain que algumas clínicas contratam, tem documentos próprios.

## 2. Quem é responsável pelos seus dados

**2.1.** A secretarIA é fornecida pela **BRAIN AI INOVA SIMPLES (I.S.)**, empresa simples de inovação inscrita no CNPJ sob o nº 66.977.878/0001-90, com sede na Avenida Alberto Lamego, nº 555, Parque Califórnia, Campos dos Goytacazes/RJ, CEP 28.016-811 ("**Brain**" ou "**nós**").

**2.2.** Pela LGPD, o **controlador** é quem toma as decisões sobre o tratamento dos dados e o **operador** é quem trata os dados em nome do controlador (art. 5º, VI e VII). Na secretarIA os papéis se dividem assim:

| Dados | Controlador | Papel da Brain |
|---|---|---|
| Atendimento e agendamento: a conversa com a clínica, os dados da consulta, os arquivos enviados, as informações de saúde que você decidir contar e os dados de quem será atendido | A **clínica** com quem você conversa | **Operadora**: trata os dados em nome e por instrução da clínica |
| Conta do Portal: e-mail de acesso, códigos, sessões e a lista de clínicas vinculadas à conta | A **Brain** | Controladora |
| Cadastro, acesso e cobrança das clínicas e das suas equipes | A **Brain** | Controladora |
| Site da secretarIA, lista de espera e contatos comerciais com clínicas | A **Brain** | Controladora |
| Segurança da plataforma, prevenção a abuso e registros de acesso | A **Brain** | Controladora |

**2.3.** A divisão se explica assim. É a clínica que decide atender você pela secretarIA, que define seus serviços, profissionais, agenda e regras, e que presta o atendimento de saúde; a Brain só executa o serviço para ela. Já a Conta do Portal é um serviço que a Brain oferece diretamente a você e que funciona com várias clínicas; por isso, para os dados dessa conta, a Brain é a controladora.

**2.4.** Para saber como a clínica trata seus dados fora da secretarIA, ou para exercer direitos sobre os dados do seu atendimento, procure a clínica. A Brain também recebe esses pedidos e os encaminha à clínica (seção 11).

## 3. Quais dados tratamos

### 3.1. Pacientes

- **Identificação e contato:** o e-mail que você informa e o nome que você digita na conversa.
- **Conversa:** as mensagens trocadas com o Assistente e com a equipe da clínica, os botões e opções escolhidos, data e hora das mensagens e a confirmação de entrega e de leitura.
- **Agendamento:** clínica, profissional, unidade, serviço, data e horário, convênio e plano informados, situação do agendamento (marcado, confirmado, remarcado, cancelado), confirmações de presença e lembretes enviados.
- **Dados de saúde (dados sensíveis):** o tipo de serviço ou de especialidade procurado pode revelar informação sobre a sua saúde; além disso, ficam registradas as informações de saúde que você decidir contar na conversa e as que estiverem nos arquivos que enviar.
- **Dados de outra pessoa:** quando você marca para outra pessoa, o nome completo de quem será atendido.
- **Arquivos:** as imagens e os PDFs que você envia, com nome, tipo e tamanho do arquivo.
- **Registros de aceite:** a data e a hora em que você tocou em "Concordo" e de outros eventos ligados ao seu atendimento, como a autorização para marcar para outra pessoa.
- **Conta do Portal:** e-mail, data de criação e de último acesso, clínicas vinculadas à conta, códigos de acesso e sessões (os códigos e os identificadores de sessão são guardados apenas como *hash*, uma transformação que não permite recuperá-los).
- **Dados técnicos:** cookies necessários ao funcionamento (seção 13) e o endereço IP da conexão, usado para limitar abusos e nos registros de acesso.
- **Sinal via Pix (só quando a clínica habilita):** nome, telefone, valor e situação do pagamento.

A secretarIA não pede CPF, data de nascimento ou endereço. Se você escrever algum desses dados na conversa, ele será tratado como parte dela.

Parte desses dados também pode ser inserida pela equipe da clínica, por exemplo ao marcar ou alterar uma consulta pelo Console.

### 3.2. Clínicas e suas equipes

- **Cadastro:** nome do responsável, nome da clínica, e-mail, telefone de WhatsApp e respostas do formulário de contratação.
- **Contas da equipe:** nome, e-mail, perfil de acesso e senha (guardada apenas por *hash*), convites e pedidos de redefinição de senha.
- **Profissionais:** nome, e-mail, especialidade, serviços e horários de atendimento.
- **Configuração da clínica:** serviços, valores, convênios, horários, endereço, informações e textos cadastrados.
- **Integrações:** a autorização de acesso ao Google Agenda da clínica ou dos seus profissionais, guardada de forma criptografada.
- **Cobrança:** e-mail de quem contrata, identificadores de cliente e de assinatura na Stripe e situação dos pagamentos. Os dados do cartão são digitados no ambiente da Stripe e não chegam à Brain.
- **Uso do serviço:** contagens mensais de pacientes atendidos e de profissionais ativos, usadas para cobrança, sem identificar pacientes.

### 3.3. Visitantes do site

- **Lista de espera e contato:** nome e e-mail, quando você os informa em um formulário.
- **Navegação:** o site não usa ferramentas de análise de audiência, pixels de publicidade ou cookies de rastreamento, e as fontes são servidas pelo próprio site, sem contato com servidores de terceiros.

## 4. Para que usamos os dados e com qual base legal

**4.1.** Cada uso de dados pessoais precisa de uma base legal (arts. 7º e 11 da LGPD). A tabela mostra as finalidades e as bases aplicáveis. Para os dados de atendimento, quem define a base legal é a clínica; indicamos a seguir as bases que fundamentam o funcionamento da secretarIA.

| Finalidade | Dados | Base legal | Controlador |
|---|---|---|---|
| Atender suas mensagens e marcar, remarcar ou cancelar o atendimento que você pediu | Identificação, contato, conversa, agendamento | Procedimentos preliminares e execução de contrato a pedido do titular (art. 7º, V) | Clínica |
| Tratar dados de saúde que aparecem no atendimento (serviço procurado, o que você conta, arquivos) | Dados de saúde | Tutela da saúde em procedimento realizado por profissionais ou serviços de saúde (art. 11, II, "f") | Clínica |
| Enviar confirmações, lembretes e avisos sobre o atendimento, por e-mail e pelo convite do Google Agenda | E-mail, dados da consulta | Art. 7º, V, e art. 11, II, "f" | Clínica |
| Registrar a consulta na agenda da clínica e avisar o profissional | Nome, serviço, convênio, data, nome de quem será atendido | Art. 7º, V, e art. 11, II, "f" | Clínica |
| Marcar para outra pessoa, inclusive crianças e adolescentes | Nome de quem será atendido, autorização declarada | Art. 7º, V, e art. 11, II, "f", observado o melhor interesse da criança e do adolescente (art. 14 e Enunciado CD/ANPD nº 1/2023) | Clínica |
| Encaminhar a conversa à equipe da clínica quando necessário ou quando você pede | Conversa | Art. 7º, V, e art. 11, II, "f" | Clínica |
| Manter, corrigir e dar suporte ao serviço prestado à clínica | Dados necessários a cada caso | Art. 7º, V, e art. 11, II, "f" | Clínica |
| Iniciar a pré-consulta no PreCheck, quando a clínica também o contrata | Identificador do paciente, nome, serviço marcado | Art. 7º, V, e art. 11, II, "f" | Clínica |
| Cobrar sinal via Pix, quando a clínica habilita | Nome, telefone, valor | Art. 7º, V | Clínica |
| Registrar o seu aceite dos Termos e eventos de autorização | Data, hora, tipo de evento | Cumprimento de obrigação legal de registrar as operações e demonstrar conformidade (art. 7º, II, e art. 37) e exercício regular de direitos (art. 7º, VI, e art. 11, II, "d") | Clínica e Brain |
| Criar a Conta do Portal, confirmar seu e-mail por código e manter sua sessão | E-mail, códigos, sessões, clínicas vinculadas | Execução do contrato de uso do Portal (art. 7º, V); como a lista de clínicas pode revelar informação de saúde, também a prevenção à fraude e a segurança do titular na identificação e autenticação (art. 11, II, "g") | Brain |
| Prestar o serviço contratado pela clínica: cadastro, acesso da equipe, suporte, cobrança | Dados da clínica e da equipe | Execução de contrato (art. 7º, V) | Brain |
| Guardar registros de acesso e proteger a plataforma contra abuso e fraude | IP, data, hora, identificadores técnicos | Cumprimento de obrigação legal (art. 7º, II, e art. 15 do Marco Civil da Internet) e legítimo interesse (art. 7º, IX) | Brain |
| Responder à lista de espera e a contatos comerciais de clínicas | Nome, e-mail | Procedimentos preliminares a pedido do titular (art. 7º, V) | Brain |
| Cumprir obrigações legais, fiscais e ordens de autoridades, e defender direitos em processos | Dados necessários a cada caso | Art. 7º, II e VI, e art. 11, II, "a" e "d" | Clínica ou Brain |

**4.2. Por que o "Concordo" não é a base legal do agendamento.** O botão "Concordo" registra que você teve acesso a estes documentos e concorda com os Termos de Uso. A base legal do atendimento não é o consentimento, e sim a execução do serviço que você pediu e a tutela da saúde, porque a clínica precisa manter o registro dos atendimentos marcados mesmo que você mude de ideia sobre o uso do chat. Se algum dia um tratamento depender do seu consentimento, ele será pedido de forma específica e destacada, e você poderá revogá-lo a qualquer momento.

**4.3.** A Brain não usa dados de pacientes para finalidades próprias, não os vende, não os usa para publicidade ou para formar perfis de consumo e não os usa para treinar modelos de inteligência artificial.

## 5. Inteligência artificial

**5.1. O que a IA faz.** Quando você escreve livremente, um modelo de linguagem interpreta a mensagem, sugere opções a partir da agenda e do cadastro da clínica e redige a resposta. O provedor é a **Anthropic** (Estados Unidos), com o modelo Claude, contratada pela Brain e acessada por interface de programação (API).

**5.2. O que é enviado ao provedor.** As instruções do Assistente, com os dados da clínica (nome, horários, serviços, nomes dos profissionais e informações cadastradas); a etapa em que o agendamento está; e as **30 mensagens mais recentes** da conversa, depois da pseudonimização descrita abaixo. **O conteúdo dos arquivos que você envia não é enviado ao provedor**: o histórico registra apenas que um arquivo chegou, com o nome ou a legenda do arquivo.

**5.3. Pseudonimização.** Antes do envio, trocamos por códigos (por exemplo, "[PACIENTE_a7f3]") o seu nome completo como registrado, o seu e-mail, o seu telefone, o nome de quem será atendido e números de CPF, telefones e e-mails que aparecerem no texto. A resposta volta com os códigos e é reconvertida antes de chegar a você. A tabela que liga cada código ao dado original fica guardada pela Brain, no Brasil.

**5.4. Limites da pseudonimização.** Pseudonimizar não é anonimizar: o dado continua sendo pessoal, porque a Brain guarda a correspondência. A troca também não alcança tudo: **partes do nome** (só o primeiro nome, por exemplo), **nomes de outras pessoas que não foram registrados** e **o conteúdo de saúde que você escrever** seguem como foram escritos. Por isso, conte na conversa apenas o necessário para o agendamento.

**5.5. Uso pelo provedor.** Pelos termos do fornecedor para uso via API, os dados enviados não são usados para treinar os modelos dele e podem ser mantidos por ele por tempo limitado para monitoramento de abuso e segurança.

**5.6. Decisões automatizadas.** O Assistente não toma decisões sobre a sua saúde nem decisões que afetem seus interesses de forma significativa: os horários oferecidos vêm da agenda da clínica, e a marcação depende da sua escolha. Você pode pedir para falar com uma pessoa a qualquer momento e pode pedir a revisão de qualquer decisão tomada de forma automatizada (art. 20 da LGPD).

## 6. Com quem compartilhamos os dados

**6.1.** Os dados são compartilhados somente na medida necessária para cada finalidade:

| Quem recebe | O que recebe | Para quê | Onde |
|---|---|---|---|
| A clínica (equipe autorizada) | A conversa, os dados do agendamento, os arquivos, o nome e o e-mail | Atender você | Brasil |
| O profissional de saúde da consulta | Nome, serviço, data, horário e convênio, por e-mail | Avisar sobre a consulta marcada | Brasil |
| Anthropic | A conversa pseudonimizada e os dados da clínica (seção 5) | Interpretar mensagens e redigir respostas | Estados Unidos |
| Google (Google Agenda da clínica ou do profissional) | Nome do paciente no título do evento; serviço, convênio, nome de quem será atendido e canal na descrição; o e-mail do paciente como convidado | Registrar a consulta na agenda da clínica e enviar o convite com lembretes | Estados Unidos e outros países |
| Cloudflare (armazenamento R2) | Os arquivos enviados pelo Portal | Guardar os arquivos | Localização definida automaticamente pelo fornecedor, podendo ser fora do Brasil |
| Hostinger | Os bancos de dados e os sistemas da plataforma, nos servidores contratados | Hospedagem | Brasil (São Paulo) |
| Provedor de envio de e-mails: Google (Gmail) | Seu e-mail e o conteúdo das mensagens enviadas (códigos, confirmações, lembretes e avisos) | Enviar e-mails | EUA e outros países onde o Google opera |
| Stripe | Dados de cobrança da clínica (não recebe dados de pacientes) | Processar pagamentos das clínicas | Estados Unidos e Brasil |
| Asaas, só quando a clínica habilita sinal via Pix | Nome, telefone e valor | Gerar a cobrança do sinal na conta da própria clínica | Brasil |
| PreCheck (produto da Brain), só quando a clínica também o contrata | Identificador do paciente, nome e serviço marcado | Iniciar a pré-consulta | Brasil; o tratamento dentro do PreCheck segue os documentos próprios dele |
| Autoridades públicas | Os dados exigidos | Cumprir lei ou ordem judicial | Brasil |

**6.2.** A equipe da Brain pode acessar dados quando necessário para implantar, configurar, dar suporte, corrigir falhas e manter a segurança da secretarIA, sempre sob dever de sigilo e limitada a essas finalidades. Em correções de falhas, registros técnicos podem conter, por tempo limitado, trechos pseudonimizados das conversas.

**6.3.** Em caso de reorganização societária, como fusão ou aquisição, os dados podem ser transferidos à empresa sucessora, que ficará obrigada a esta Política.

**6.4. Dados recebidos das APIs do Google (Google Agenda).** O que lemos, para que usamos, onde e por quanto tempo guardamos, com quem compartilhamos, como revogar o acesso e a declaração de Uso Limitado estão em [Uso de dados do Google](#uso-de-dados-do-google), com [versão em inglês](#google-user-data-english-version).

## 7. Transferência internacional de dados

**7.1.** Parte dos fornecedores da seção 6 trata dados fora do Brasil: a **Anthropic** (Estados Unidos), o **Google** (Estados Unidos e outros países), a **Cloudflare** (localização definida pelo fornecedor) e a **Stripe** (Estados Unidos, apenas dados das clínicas). O mesmo vale, se for o caso, para o provedor de envio de e-mails indicado na seção 6.

**7.2.** Essas transferências se apoiam no art. 33 da LGPD, em especial na necessidade da transferência para executar o serviço pedido pelo titular (art. 33, IX) e nas garantias contratuais de proteção de dados oferecidas pelos fornecedores (art. 33, II), observada a Resolução CD/ANPD nº 19/2024. Para reduzir o que sai do país, a conversa é pseudonimizada antes de ir ao provedor de IA (seção 5) e os arquivos não são enviados a ele.

## 8. Por quanto tempo guardamos os dados

**8.1.** Guardamos os dados apenas pelo tempo necessário para as finalidades desta Política ou para cumprir obrigações legais (arts. 15 e 16 da LGPD):

| Dados | Por quanto tempo |
|---|---|
| Conversas, agendamentos, arquivos e registros de aceite | Enquanto a clínica usar a secretarIA ou até que ela determine a eliminação. Encerrado o contrato com a clínica, são eliminados ou devolvidos à clínica, conforme a escolha dela; registros de agenda podem ser mantidos de forma anonimizada |
| Visita aberta no Portal sem nenhuma interação (sem mensagem, sem e-mail e sem agendamento) | Eliminada automaticamente cerca de 24 horas depois |
| Autorização de acesso ao Google Agenda (token de atualização) | Enquanto a integração estiver conectada. Ao desconectar no Portal, o token é excluído imediatamente; os eventos já criados continuam na agenda da clínica, que é dela |
| Horário reservado à espera do código | Até 10 minutos; depois disso a reserva é liberada |
| Código de acesso enviado por e-mail | Válido por 10 minutos e de uso único |
| Sessão do Portal no navegador | Até 90 dias desde o último uso, ou até você sair da conta |
| Conta do Portal | Enquanto você a mantiver; você pode pedir o encerramento a qualquer momento |
| Cadastro e contas da equipe da clínica | Durante o contrato e, depois, pelos prazos legais de prescrição e de guarda de documentos |
| Dados de cobrança das clínicas | Pelos prazos exigidos pela legislação fiscal e contábil |
| Registros de acesso a aplicações (IP, data e hora) | Pelo prazo mínimo de 6 meses (art. 15 do Marco Civil da Internet) |
| Lista de espera e contatos comerciais | Até o fim do contato comercial ou até você pedir a exclusão |

**8.2.** Terminados esses prazos, os dados são eliminados ou anonimizados, salvo nas hipóteses em que a lei permite ou exige a conservação (art. 16 da LGPD), como o cumprimento de obrigação legal e o exercício de direitos.

## 9. Como protegemos os dados

**9.1.** Adotamos medidas técnicas e administrativas para proteger os dados (art. 46 da LGPD), entre elas:

- conexões criptografadas (HTTPS) entre o seu navegador e a plataforma;
- separação de dados por clínica: cada clínica acessa apenas os dados dos próprios pacientes, e cada pessoa da equipe acessa apenas o permitido pelo seu perfil;
- acesso ao Portal por código de uso único, com validade de 10 minutos e limite de tentativas; códigos, sessões e senhas guardados apenas por *hash*;
- cookies de sessão protegidos contra leitura por scripts e restritos a conexões seguras;
- autorizações de acesso ao Google Agenda guardadas de forma criptografada;
- pseudonimização da conversa antes do envio ao provedor de inteligência artificial;
- arquivos verificados pelo conteúdo (só imagens e PDF, até 20 MB), guardados em armazenamento privado e entregues apenas a quem está autenticado, sem link público;
- limites de uso para conter abusos e tentativas automatizadas;
- registros técnicos que evitam guardar o conteúdo das mensagens, e-mails e códigos.

**9.2.** Nenhum sistema é totalmente imune a falhas ou ataques. Se você souber de alguma vulnerabilidade ou suspeitar de uso indevido, avise o Encarregado (seção 16).

## 10. Incidentes de segurança

**10.1.** Se ocorrer um incidente de segurança que possa causar risco ou dano relevante aos titulares, ele será comunicado à Autoridade Nacional de Proteção de Dados (ANPD) e aos titulares afetados, na forma do art. 48 da LGPD e da Resolução CD/ANPD nº 15/2024.

**10.2.** Quando o incidente envolver dados de atendimento, a Brain, como operadora, comunica a clínica sem demora injustificada, para que ela, como controladora, faça as comunicações cabíveis. Quando envolver dados de que a Brain é controladora, a própria Brain faz as comunicações.

## 11. Seus direitos e como exercê-los

**11.1.** A LGPD garante a você os direitos de (art. 18):

- confirmar se tratamos seus dados e acessá-los;
- corrigir dados incompletos, inexatos ou desatualizados;
- pedir a anonimização, o bloqueio ou a eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei;
- pedir a portabilidade dos dados a outro fornecedor;
- pedir a eliminação dos dados tratados com base no consentimento, quando for o caso;
- saber com quem os dados foram compartilhados;
- ser informado sobre a possibilidade de não consentir e as consequências da negativa, e revogar o consentimento, quando for o caso;
- opor-se a tratamento feito em desconformidade com a lei;
- pedir a revisão de decisões tomadas apenas com base em tratamento automatizado (art. 20);
- reclamar à ANPD.

**11.2. A quem pedir.**

- **Dados do seu atendimento** (conversa, agendamentos, arquivos): faça o pedido à **clínica**, que é a controladora. Você também pode escrever ao Encarregado da Brain, que encaminhará o pedido à clínica e a apoiará no atendimento.
- **Dados da Conta do Portal** e demais dados de que a Brain é controladora: escreva ao **Encarregado da Brain** (seção 16).

**11.3. Como atendemos.** Por enquanto, o Portal não tem uma opção de autoatendimento para exportar ou excluir dados: os pedidos são feitos pelos canais acima e atendidos pela equipe da Brain e da clínica. Para proteger você, podemos confirmar a sua identidade antes de atender, por exemplo com um código enviado ao e-mail da sua conta. A confirmação de existência e o acesso aos dados seguem os prazos do art. 19 da LGPD: em formato simplificado, imediatamente, ou por declaração clara e completa em até 15 dias contados do pedido.

**11.4. Limites.** Alguns dados podem ser mantidos mesmo após um pedido de eliminação, quando a lei permitir ou exigir (art. 16 da LGPD), por exemplo para a clínica cumprir obrigações legais ou para o exercício de direitos. Nesses casos, informaremos o motivo.

**11.5.** Você pode reclamar à ANPD pelo site [gov.br/anpd](https://www.gov.br/anpd).

## 12. Crianças e adolescentes

**12.1.** A Conta do Portal destina-se a pessoas com 18 anos ou mais. O agendamento para criança ou adolescente deve ser feito por um dos pais, pelo responsável legal ou por pessoa autorizada por eles, usando a opção de marcar para outra pessoa, e adolescentes devem usar a secretarIA com a participação dos pais ou responsáveis.

**12.2.** Os dados de crianças e adolescentes são tratados apenas para o agendamento e o atendimento de saúde, no seu melhor interesse (art. 14 da LGPD e Enunciado CD/ANPD nº 1/2023), com as bases legais da seção 4. Coletamos apenas o necessário: no agendamento para outra pessoa, o nome de quem será atendido.

## 13. Cookies e armazenamento no navegador

**13.1.** A secretarIA usa somente cookies necessários ao funcionamento e preferências guardadas no seu navegador. Não usamos cookies de publicidade, de análise de audiência ou de rastreamento.

| Nome | Onde | Para quê | Duração |
|---|---|---|---|
| `__Host-patient_pending` | Portal do Paciente | Identificar a sua visita antes da confirmação do e-mail | 24 horas |
| `__Host-patient_session` | Portal do Paciente | Manter você conectado à Conta do Portal | Até 90 dias desde o último uso |
| `__Host-refresh_token` | Console e site (equipes das clínicas) | Manter a sessão da equipe conectada | Até 14 dias |
| `__Host-staff_account` e `__Host-staff_setup` | Console | Lembrar a conta da equipe e concluir o primeiro acesso | Até 14 dias e até o fim do prazo do link de primeiro acesso |
| Preferência de tema e do painel lateral (armazenamento local) | Portal, Console e site | Lembrar se você prefere o tema claro ou escuro e o estado do painel lateral | Até você limpar os dados do navegador |
| Aviso dispensado (armazenamento da sessão) | Console | Não repetir um aviso que você já fechou | Até fechar a aba |

**13.2.** Os cookies de sessão são essenciais: sem eles não é possível entrar no Portal ou no Console. Você pode apagá-los pelo seu navegador, mas precisará entrar de novo.

## 14. WhatsApp em breve

**14.1.** Hoje a secretarIA não atende pelo WhatsApp nem trata dados por esse canal. Antes de ativá-lo, esta Política será atualizada para explicar quais dados serão tratados e por quais fornecedores.

## 15. Alterações desta Política

**15.1.** Podemos atualizar esta Política para refletir mudanças no serviço, nos fornecedores ou na lei. A versão vigente fica sempre nesta página, com a data da última atualização.

**15.2.** Mudanças relevantes, como novas finalidades ou novos fornecedores, serão comunicadas às clínicas por e-mail e aos pacientes por meio razoável, como e-mail ou aviso no próprio atendimento, antes de entrarem em vigor.

## 16. Encarregado e contato

**16.1.** O Encarregado pelo tratamento de dados pessoais da Brain (art. 41 da LGPD) pode ser contatado pelo e-mail **brain.lmtd@gmail.com**.

**16.2.** Correspondência: BRAIN AI INOVA SIMPLES (I.S.), Avenida Alberto Lamego, nº 555, Parque Califórnia, Campos dos Goytacazes/RJ, CEP 28.016-811.

**16.3.** Para pedidos sobre os dados do seu atendimento, você também pode procurar diretamente a clínica com quem conversou.
