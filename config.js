/* =====================================================================
   O SERTÃO É NOTÍCIA - ARQUIVO DE CONFIGURAÇÃO
   ---------------------------------------------------------------------
   Este é o ÚNICO arquivo que você precisa editar para trocar links,
   programação e conteúdos do aplicativo.

   Dicas:
   - Textos ficam sempre entre aspas: "assim".
   - Cada item de uma lista termina com vírgula.
   - Onde estiver escrito TROCAR, coloque o seu dado real.
   - Horários no formato "HH:MM" (24h). Dias: "dom","seg","ter","qua",
     "qui","sex","sab"  ou atalhos  "todos", "seg-sex", "fds".
   ===================================================================== */

window.APP_CONFIG = {

  nome: "O Sertão é Notícia",

  /* WhatsApp da redação/estúdio: só números, com 55 + DDD.
     Ex.: "5587999998888"                                       TROCAR */
  whatsapp: "",

  /* ------------------------------------------------------------------
     1) NOTÍCIAS
     modo: "site"  -> mostra o site inteiro dentro do app
           "lista" -> mostra as últimas matérias em cards (puxadas do
                      WordPress) e abre a matéria dentro do app
  ------------------------------------------------------------------ */
  noticias: {
    site: "https://osertaoenoticia.com.br",
    modo: "site",
    quantidade: 20
  },

  /* ------------------------------------------------------------------
     2) TV
  ------------------------------------------------------------------ */
  tv: {
    nome: "TV Sertão é Notícia",
    /* Link .m3u8 do sinal da TV */
    sinal: "https://srv3.zcast.com.br/comunicacao7839/comunicacao7839/playlist.m3u8",
    whatsapp: "",       // vazio = usa o WhatsApp geral lá de cima
    programacao: [
      { dias: "seg-sex", inicio: "06:00", fim: "08:00", titulo: "Bom Dia Sertão", apresentador: "TROCAR" },
      { dias: "seg-sex", inicio: "12:00", fim: "13:00", titulo: "Sertão é Notícia - 1ª edição", apresentador: "TROCAR" },
      { dias: "seg-sex", inicio: "18:00", fim: "19:00", titulo: "Sertão é Notícia - 2ª edição", apresentador: "TROCAR" },
      { dias: "sab",     inicio: "10:00", fim: "12:00", titulo: "Sábado no Sertão", apresentador: "TROCAR" },
      { dias: "dom",     inicio: "09:00", fim: "11:00", titulo: "Domingo de Forró", apresentador: "TROCAR" }
    ]
  },

  /* ------------------------------------------------------------------
     3) RÁDIO
  ------------------------------------------------------------------ */
  radio: {
    nome: "Rádio Sertão é Notícia",
    frequencia: "",     // ex.: "FM 104,9" (deixe vazio se for só web)
    /* Link de transmissão (Shoutcast/Icecast ou .m3u8).
       Precisa começar com https:// para tocar dentro do Google Sites.
       Links "listen.pls" também funcionam: o app converte sozinho. */
    sinal: "https://stm27.xcast.com.br:6950/stream?sid=1",
    whatsapp: "",
    programacao: [
      { dias: "seg-sex", inicio: "05:00", fim: "07:00", titulo: "Madrugada Sertaneja", apresentador: "TROCAR" },
      { dias: "seg-sex", inicio: "07:00", fim: "09:00", titulo: "Jornal da Manhã", apresentador: "TROCAR" },
      { dias: "seg-sex", inicio: "09:00", fim: "12:00", titulo: "Manhã da Gente", apresentador: "TROCAR" },
      { dias: "seg-sex", inicio: "12:00", fim: "14:00", titulo: "Sertão Meio-Dia", apresentador: "TROCAR" },
      { dias: "seg-sex", inicio: "14:00", fim: "18:00", titulo: "Tarde de Sucessos", apresentador: "TROCAR" },
      { dias: "fds",     inicio: "08:00", fim: "12:00", titulo: "Forró de Raiz", apresentador: "TROCAR" }
    ]
  },

  /* ------------------------------------------------------------------
     4) CONTEÚDOS (streaming estilo Netflix)
     Cada linha da lista "playlists" vira uma fileira no app.
     É só colar o LINK da playlist do YouTube (normal ou de Programas).
     Os episódios aparecem sozinhos.
     - titulo (opcional): nome da fileira. Sem ele, usa o nome da playlist.
     Para tirar uma fileira, apague a linha. Para mudar a ordem, mude a
     linha de lugar.

     ATUALIZAÇÃO AUTOMÁTICA DOS EPISÓDIOS
     Com a chave da API do YouTube abaixo, episódios novos entram sozinhos.
     Sem a chave, o app usa a cópia de 16/12/2026 (arquivo catalogo.js) e
     o player continua tocando a playlist inteira e atualizada.
  ------------------------------------------------------------------ */
  conteudos: {
    youtubeApiKey: "",   // opcional: chave "YouTube Data API v3"

    destaque: "https://www.youtube.com/playlist?list=PLZgocInge_No",

    playlists: [
      { titulo: "Profetas da Chuva 2026",     link: "https://www.youtube.com/playlist?list=PLZgocInge_No" },
      { titulo: "Reportagens",                link: "https://www.youtube.com/playlist?list=PLBFJi5K7G_54" },
      { titulo: "Minuto O Sertão é Notícia",  link: "https://www.youtube.com/playlist?list=PLAuko8mgDjRs" },
      { titulo: "Entrevistas",                link: "https://www.youtube.com/playlist?list=PLCGwDcglDKd0" },
      { titulo: "Sertão em Foco",             link: "https://www.youtube.com/playlist?list=PLAfHv2u0vpdw" },
      { titulo: "Bom Dia Sertão",             link: "https://www.youtube.com/playlist?list=PLwjDpipS_NUykmrxxGvhdtw2J7RzMefh_" },
      { titulo: "Conhecendo o Sertão",        link: "https://www.youtube.com/playlist?list=PLS0K-3BDdViI" },
      { titulo: "Câmara Agora",               link: "https://www.youtube.com/playlist?list=PLwjDpipS_NUxJzVz7ZIHgkLnUVXygJNrm" },
      { titulo: "O Sertão é Notícia: Entrevista", link: "https://www.youtube.com/playlist?list=PLNvKjAg6ftPo" },
      { titulo: "Eleições 2026",              link: "https://www.youtube.com/playlist?list=PLKZpFOhUJhRY" },
      { titulo: "Siará Tech Summit 2026",     link: "https://www.youtube.com/playlist?list=PLOW4HviCrhmU" },
      { titulo: "PEC Brasil 2026",            link: "https://www.youtube.com/playlist?list=PLB3KXr4J0080" },
      { titulo: "Festejos de Santo Antônio 2026", link: "https://www.youtube.com/playlist?list=PLwjDpipS_NUxvt2D6uoM2eN1v3FC2XhM1" },
      { titulo: "Futsal Quixeramobinense 2026/2027", link: "https://www.youtube.com/playlist?list=PLX5g3Is8lC8E" },
      { titulo: "Supercopa de Futsal 2026",   link: "https://www.youtube.com/playlist?list=PLGrshiFTvq5s" },
      { titulo: "Siará Tech Summit 2025",     link: "https://www.youtube.com/playlist?list=PLdAV3370TPog" },
      { titulo: "Copa Leite 2025",            link: "https://www.youtube.com/playlist?list=PLb6Ko9G8cFfA" }
    ],

    /* ÁUDIOS do Internet Archive (podcasts, programas de rádio gravados).
       Cole o link da página do item, ex.:
       { titulo: "Podcast ep. 1", link: "https://archive.org/details/NOME-DO-ITEM" }
       Enquanto a lista estiver vazia, a fileira de áudios não aparece. */
    audiosTitulo: "Podcasts e áudios",
    audios: [
    ]
  }
};
