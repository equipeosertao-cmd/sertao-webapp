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

  /* Banco de dados do painel (o mesmo projeto Firebase do Sertão Plus).
     O que você salvar no painel (admin.html) vale por cima deste arquivo. */
  firebase: { apiKey: "AIzaSyBz06Yg_QkZIdRSiJomJ9nAX2KYSM4Bk3A", authDomain: "sertaoplus.firebaseapp.com", projectId: "sertaoplus", storageBucket: "sertaoplus.firebasestorage.app", messagingSenderId: "968593324721", appId: "1:968593324721:web:55682e27ce081846e20090" },
  firebaseDoc: "osen-app",


  /* ------------------------------------------------------------------
     1) NOTÍCIAS: o site que abre na aba Notícias
  ------------------------------------------------------------------ */
  noticias: {
    site: "https://osertaoenoticia.com.br"
  },

  /* ------------------------------------------------------------------
     2) TV
  ------------------------------------------------------------------ */
  tv: {
    nome: "TV O Sertão é Notícia",
    descricao: "Canal de televisão digital com programação 24 horas: informação, entretenimento, cultura, esporte e conteúdos de interesse público. Jornalismo com raízes no que importa.",
    generos: "Notícia, Música, Esporte",
    /* Link .m3u8 do sinal da TV */
    sinal: "https://srv3.zcast.com.br/comunicacao7839/comunicacao7839/playlist.m3u8",
    programacao: [
      { dias: "seg-sex", inicio: "00:00", fim: "04:00", titulo: "Conexão Rádio O Sertão é Notícia: Clássicos do Forró", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "seg-sex", inicio: "04:00", fim: "06:00", titulo: "Conexão Rádio O Sertão é Notícia: Canta Nordeste", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "seg-sex", inicio: "06:00", fim: "08:00", titulo: "Conexão Rádio O Sertão é Notícia: Baú Sertanejo", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "seg-sex", inicio: "08:00", fim: "11:00", titulo: "Sertãozinho", apresentador: "", info: "Desenhos animados" },
      { dias: "seg-sex", inicio: "11:00", fim: "13:00", titulo: "Programação especial", apresentador: "", info: "Programas variados e reprises" },
      { dias: "seg-sex", inicio: "13:00", fim: "15:00", titulo: "Conexão Rádio O Sertão é Notícia: Vozes do Sertão", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "seg-sex", inicio: "15:00", fim: "00:00", titulo: "Programação especial", apresentador: "", info: "Programas variados e reprises" },
      { dias: "sab", inicio: "00:00", fim: "04:00", titulo: "Conexão Rádio O Sertão é Notícia: Madrugada Insônia", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "sab", inicio: "04:00", fim: "06:00", titulo: "Conexão Rádio O Sertão é Notícia: Canta Nordeste", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "sab", inicio: "06:00", fim: "08:00", titulo: "Conexão Rádio O Sertão é Notícia: Vozes do Sertão", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "sab", inicio: "08:00", fim: "11:00", titulo: "Sertãozinho", apresentador: "", info: "Desenhos animados" },
      { dias: "sab", inicio: "11:00", fim: "14:00", titulo: "Energia 104", apresentador: "Pedro Ferreira", info: "" },
      { dias: "sab", inicio: "14:00", fim: "00:00", titulo: "Programação especial", apresentador: "", info: "Programas variados e reprises" },
      { dias: "dom", inicio: "00:00", fim: "04:00", titulo: "Conexão Rádio O Sertão é Notícia: Madrugada Insônia", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "dom", inicio: "04:00", fim: "06:00", titulo: "Conexão Rádio O Sertão é Notícia: Canta Nordeste", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "dom", inicio: "06:00", fim: "08:00", titulo: "Conexão Rádio O Sertão é Notícia: Vozes do Sertão", apresentador: "", info: "Simultâneo com a rádio" },
      { dias: "dom", inicio: "08:00", fim: "00:00", titulo: "Programação especial", apresentador: "", info: "Programas variados e reprises" }
    ]
  },

  /* ------------------------------------------------------------------
     3) RÁDIO
  ------------------------------------------------------------------ */
  radio: {
    nome: "Rádio O Sertão é Notícia",
    descricao: "A rádio do O Sertão é Notícia, ao vivo 24 horas: música, informação e a companhia de quem é do Sertão.",
    generos: "Música, Notícia",
    frequencia: "",     // ex.: "FM 104,9" (deixe vazio se for só web)
    /* Link de transmissão (Shoutcast/Icecast ou .m3u8).
       Precisa começar com https:// para tocar dentro do Google Sites.
       Links "listen.pls" também funcionam: o app converte sozinho. */
    sinal: "https://stm27.xcast.com.br:6950/stream?sid=1",
    programacao: [
      { dias: "seg-sex", inicio: "00:00", fim: "04:00", titulo: "Clássicos do Forró", info: "Retransmissão" },
      { dias: "seg-sex", inicio: "04:00", fim: "06:00", titulo: "Canta Nordeste", info: "Original" },
      { dias: "seg-sex", inicio: "06:00", fim: "08:00", titulo: "Baú Sertanejo", info: "Programação musical" },
      { dias: "seg-sex", inicio: "08:00", fim: "11:00", titulo: "Bom Dia Sertão", info: "Ao vivo · Original" },
      { dias: "seg-sex", inicio: "11:00", fim: "12:00", titulo: "Clube do Brega", info: "Original" },
      { dias: "seg-sex", inicio: "12:00", fim: "12:30", titulo: "Central do Esporte", info: "Esportes" },
      { dias: "seg-sex", inicio: "12:30", fim: "13:00", titulo: "Jornal Conexão Notícia", info: "Jornalismo" },
      { dias: "seg-sex", inicio: "13:00", fim: "15:00", titulo: "Vozes do Sertão", info: "Original" },
      { dias: "seg-sex", inicio: "15:00", fim: "15:30", titulo: "Boletim O Sertão é Notícia", info: "Ao vivo · Original" },
      { dias: "seg-sex", inicio: "15:30", fim: "18:00", titulo: "Clube do Forró", info: "Original" },
      { dias: "seg-sex", inicio: "18:00", fim: "18:20", titulo: "Santo Terço", info: "Retransmissão" },
      { dias: "seg-sex", inicio: "18:20", fim: "19:00", titulo: "Jornal O Sertão é Notícia", info: "Ao vivo" },
      { dias: "seg-sex", inicio: "19:00", fim: "20:00", titulo: "A Voz do Brasil", info: "Rede Nacional" },
      { dias: "seg-sex", inicio: "20:00", fim: "21:00", titulo: "Sertão Mix", info: "Original" },
      { dias: "seg-sex", inicio: "21:00", fim: "00:00", titulo: "Love Music", info: "Original" },
      { dias: "sab", inicio: "00:00", fim: "04:00", titulo: "Madrugada Insônia", info: "Madrugada" },
      { dias: "sab", inicio: "04:00", fim: "06:00", titulo: "Canta Nordeste", info: "Original" },
      { dias: "sab", inicio: "06:00", fim: "08:00", titulo: "Vozes do Sertão", info: "Original" },
      { dias: "sab", inicio: "08:00", fim: "11:00", titulo: "Estação Saudade", info: "Original" },
      { dias: "sab", inicio: "11:00", fim: "14:00", titulo: "Energia 104", info: "Retransmissão" },
      { dias: "sab", inicio: "14:00", fim: "18:00", titulo: "Sertão Music", info: "Original" },
      { dias: "sab", inicio: "18:00", fim: "22:00", titulo: "Clube do Forró", info: "Original" },
      { dias: "sab", inicio: "22:00", fim: "00:00", titulo: "Love Music", info: "Original" },
      { dias: "dom", inicio: "00:00", fim: "04:00", titulo: "Madrugada Insônia", info: "Madrugada" },
      { dias: "dom", inicio: "04:00", fim: "06:00", titulo: "Canta Nordeste", info: "Original" },
      { dias: "dom", inicio: "06:00", fim: "08:00", titulo: "Vozes do Sertão", info: "Original" },
      { dias: "dom", inicio: "08:00", fim: "12:00", titulo: "Clube do Brega", info: "Original" },
      { dias: "dom", inicio: "12:00", fim: "18:00", titulo: "Sertão Music", info: "Original" },
      { dias: "dom", inicio: "18:00", fim: "22:00", titulo: "Clube do Forró", info: "Original" },
      { dias: "dom", inicio: "22:00", fim: "00:00", titulo: "Love Music", info: "Original" }
    ]
  },

  /* ------------------------------------------------------------------
     4) CONTEÚDOS (streaming estilo Netflix)
     Cada linha da lista "playlists" vira uma fileira no app.
     É só colar o LINK da playlist do YouTube (normal ou de Programas).
     Os episódios aparecem sozinhos.
     - titulo: nome do programa (sem ele, usa o nome da playlist)
     - categoria: em qual fileira ele aparece (Programas, Jornalismo,
       Coberturas especiais, Esportes... pode criar outras)
     - descricao: texto curto da página do programa
     - capa (opcional): link de uma imagem 16:9. Sem ela, o app usa a
       imagem do episódio mais recente.
     Para tirar um programa, apague o bloco. A ordem da lista é a ordem
     em que aparecem.

     ATUALIZAÇÃO AUTOMÁTICA DOS EPISÓDIOS
     Com a chave da API do YouTube abaixo, episódios novos entram sozinhos.
     Sem a chave, o app usa a cópia de 16/12/2026 (arquivo catalogo.js) e
     o player continua tocando a playlist inteira e atualizada.
  ------------------------------------------------------------------ */
  conteudos: {
    youtubeApiKey: "",   // opcional: chave "YouTube Data API v3"
    canal: "@osertaoenoticiaofc",   // canal do YouTube: quando entrar ao vivo, a live aparece na TV ao vivo e em Conteúdos (precisa da chave)

    /* Programas que aparecem girando no topo da aba Conteúdos */
    destaques: [
      "https://www.youtube.com/playlist?list=PLZgocInge_No",
      "https://www.youtube.com/playlist?list=PLwjDpipS_NUykmrxxGvhdtw2J7RzMefh_",
      "https://www.youtube.com/playlist?list=PLwjDpipS_NUxvt2D6uoM2eN1v3FC2XhM1",
      "https://www.youtube.com/playlist?list=PLAfHv2u0vpdw",
      "https://www.youtube.com/playlist?list=PLX5g3Is8lC8E"
    ],

    playlists: [
      { titulo: "Profetas da Chuva 2026", categoria: "Coberturas especiais",
        descricao: "3º Encontro dos Profetas da Chuva de Quixeramobim: tradição e previsões para o inverno de 2027.",
        link: "https://www.youtube.com/playlist?list=PLZgocInge_No" },
      { titulo: "Bom Dia Sertão", categoria: "Programas",
        descricao: "O matinal da TV O Sertão é Notícia, com as principais notícias e entrevistas do Sertão Central.",
        link: "https://www.youtube.com/playlist?list=PLwjDpipS_NUykmrxxGvhdtw2J7RzMefh_" },
      { titulo: "Sertão em Foco", categoria: "Programas",
        descricao: "Entrevistas aprofundadas sobre desenvolvimento, trabalho e gestão no Sertão.",
        link: "https://www.youtube.com/playlist?list=PLAfHv2u0vpdw" },
      { titulo: "Conhecendo o Sertão", categoria: "Programas",
        descricao: "A história e a cultura das cidades do Sertão Central.",
        link: "https://www.youtube.com/playlist?list=PLS0K-3BDdViI" },
      { titulo: "Câmara Agora", categoria: "Programas",
        descricao: "O que acontece nas câmaras municipais da região.",
        link: "https://www.youtube.com/playlist?list=PLwjDpipS_NUxJzVz7ZIHgkLnUVXygJNrm" },
      { titulo: "Minuto O Sertão é Notícia", categoria: "Programas",
        descricao: "Informação rápida, em um minuto.",
        link: "https://www.youtube.com/playlist?list=PLAuko8mgDjRs" },
      { titulo: "O Sertão é Notícia: Entrevista", categoria: "Programas",
        descricao: "Conversas com personagens do Sertão.",
        link: "https://www.youtube.com/playlist?list=PLNvKjAg6ftPo" },
      { titulo: "Reportagens", categoria: "Jornalismo",
        descricao: "As reportagens da equipe O Sertão é Notícia.",
        link: "https://www.youtube.com/playlist?list=PLBFJi5K7G_54" },
      { titulo: "Entrevistas", categoria: "Jornalismo",
        descricao: "Entrevistas com autoridades, especialistas e gente do Sertão.",
        link: "https://www.youtube.com/playlist?list=PLCGwDcglDKd0" },
      { titulo: "Eleições 2026", categoria: "Jornalismo",
        descricao: "Cobertura especial das eleições de 2026.",
        link: "https://www.youtube.com/playlist?list=PLKZpFOhUJhRY" },
      { titulo: "Festejos de Santo Antônio 2026", categoria: "Coberturas especiais",
        descricao: "Cobertura completa dos festejos do padroeiro de Quixeramobim.",
        link: "https://www.youtube.com/playlist?list=PLwjDpipS_NUxvt2D6uoM2eN1v3FC2XhM1" },
      { titulo: "Siará Tech Summit 2026", categoria: "Coberturas especiais",
        descricao: "Tecnologia, inovação e empreendedorismo no maior evento do Sertão.",
        link: "https://www.youtube.com/playlist?list=PLOW4HviCrhmU" },
      { titulo: "PEC Brasil 2026", categoria: "Coberturas especiais",
        descricao: "Entrevistas direto do maior evento do agro brasileiro.",
        link: "https://www.youtube.com/playlist?list=PLB3KXr4J0080" },
      { titulo: "Siará Tech Summit 2025", categoria: "Coberturas especiais",
        descricao: "Feira do Empreendedor e Siará Tech Summit 2025.",
        link: "https://www.youtube.com/playlist?list=PLdAV3370TPog" },
      { titulo: "Copa Leite 2025", categoria: "Coberturas especiais",
        descricao: "Os melhores momentos da 7ª Copa Leite em Quixeramobim.",
        link: "https://www.youtube.com/playlist?list=PLb6Ko9G8cFfA" },
      { titulo: "Futsal Quixeramobinense 2026/2027", categoria: "Esportes",
        descricao: "Jogos completos do Campeonato Quixeramobinense de Futsal.",
        link: "https://www.youtube.com/playlist?list=PLX5g3Is8lC8E" },
      { titulo: "Supercopa de Futsal 2026", categoria: "Esportes",
        descricao: "Quixeramobim na Supercopa Internacional de Ligas de Futsal.",
        link: "https://www.youtube.com/playlist?list=PLGrshiFTvq5s" }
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
