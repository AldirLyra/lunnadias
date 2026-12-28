Site Lunna Dias (lunnadias.com.br)
Por: Aldir Lyra

Site estático, sem etapa de build. O GitHub Pages publica o que estiver na branch master.

index.html            página principal
artigo1..3.html       artigos do blog
thanks.html           confirmação do antigo formulário de contato
emailRecebido.html    página de download dos e-books, destino do e-mail de confirmação do Brevo
assets/js/cena.js     abertura em 3D (biblioteca three.js r179)
assets/js/site.js     animações (biblioteca Motion 15.0.3) e formulários
img/                  material original da cliente, não é usado pelas páginas
ebooks/               PDFs para download

FORMULÁRIOS SEM SPAM
Os formulários só enviam quando o site está em lunnadias.com.br.
Enquanto os dois campos de FORMULARIOS (topo de assets/js/site.js) estiverem vazios, o envio continua pelo FormSubmit.

1. E-books, no Brevo (brevo.com)
   - Crie a conta gratuita com o e-mail da Lunna e uma lista de contatos chamada "E-books".
   - Crie um formulário de inscrição com o campo de e-mail e a confirmação dupla (double opt-in).
   - Na página exibida depois da confirmação, use https://lunnadias.com.br/emailRecebido.html
   - Em Compartilhar, copie o endereço do formulário e cole em "brevo".
   Os contatos ficam na lista do Brevo, sem um e-mail por cadastro na caixa de entrada.

2. Contato, no Web3Forms (web3forms.com)
   - Informe o e-mail da Lunna para receber a chave de acesso e cole em "web3forms".
   - No painel, ative o hCaptcha para essa chave.

Depois de trocar, faça um envio de teste em cada formulário no site publicado.
