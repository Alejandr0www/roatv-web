// Curated subset of https://dearbulut.github.io/iptv/playlists/vod/movies.m3u
// TMDB IDs deliberately pinned to the correct release. Never run remote scripts.
const directVod = (() => {
  const provider = { id: 'dearbulut-vod', name: 'Dearbulut VOD' };
  const entries = [
    {
      id: 1419406,
      type: 'movie',
      title: 'Operación Sombra',
      releaseDate: '2025-08-16',
      posterUrl: 'https://image.tmdb.org/t/p/w500/wjlVzxQ0qKgrwm66nc6nRnxWJ3J.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/4BtL2vvEufDXDP4u6xQjjQ1Y2aT.jpg',
      overview:
        'Unos astutos y traicioneros ladrones desafian a la Policía Judicial de Macao. La Policía, que se encontraba en una dura batalla, invita de nuevo al experto en rastreo Huang De Zhong, retirado desde hace muchos años, a unir fuerzas con la joven élite del Departamento de Investigación Criminal de la Policía Judicial. Bajo la colisión de las técnicas tradicionales de rastreo y la alta tecnología, la policía y los criminales luchan con ingenio y valentía, y se lanzan a un duelo entre el bien y el mal parecido al juego del gato y el ratón.',
      rating: 8.348,
      edition: 'Idioma sin confirmar',
      url: 'https://archive.org/download/the-shadows-edge-2025-720p/The%20Shadows%20Edge%20(2025)%20(720p).ia.mp4',
    },
    {
      id: 10331,
      type: 'movie',
      title: 'La noche de los muertos vivientes',
      releaseDate: '1968-10-04',
      posterUrl: 'https://image.tmdb.org/t/p/w500/5cjDlHqfb6CJV9gUcAcSp7jlEs4.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/5KtmBSqFtHY3I9t8lgH27Mc0bqY.jpg',
      overview:
        'Las radiaciones procedentes de un satélite provocan un fenómeno terrorífico: los muertos salen de sus tumbas y atacan a los hombres para alimentarse. La acción comienza en un cementerio de Pennsylvania, donde Barbara, después de ser atacada por un muerto viviente, huye hacia una granja. Allí también se ha refugiado Ben. Ambos construirán barricadas para defenderse de una multitud de despiadados zombies que sólo pueden ser vencidos con un golpe en la cabeza.',
      rating: 7.6,
      edition: 'Español',
      url: 'https://archive.org/download/night-of-the-living-dead-1968-doblada-al-espanol/Night%20of%20the%20Living%20Dead%20(1968)%20Doblada%20al%20espa%C3%B1ol.mp4',
    },
    {
      id: 39890,
      type: 'movie',
      title: 'El hotel del terror',
      releaseDate: '1960-09-09',
      posterUrl: 'https://image.tmdb.org/t/p/w500/3p0l22MjCJTcvCeOKT1NGh5pRK3.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/bL5RTR6JXRc2tEjbTsUbGxem8gU.jpg',
      overview:
        'Una estudiante que investiga la brujería viaja a un pueblo de Nueva Inglaterra donde los vecinos ocultan un antiguo pacto.',
      rating: 6.468,
      edition: 'Español',
      url: 'https://archive.org/download/ElHotelDelTerror1960Espanol/El%20hotel%20del%20terror%20-1960-%20espa%C3%B1ol.mp4',
    },
    {
      id: 244,
      type: 'movie',
      title: 'King Kong',
      releaseDate: '1933-04-07',
      posterUrl: 'https://image.tmdb.org/t/p/w500/wlRhyQOC67Q9dxqd2Fpsh64kFHh.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/lYfHa1AtkUMtplrKx7SRLHpwonW.jpg',
      overview:
        'Un equipo de cine van a rodar una película a la misteriosa isla de Teschio, al este de Sumatra. Allí los recién llegados descubren la existencia de una civilización prehistórica y de una tribu ancestral que secuestra a la atractiva Ann, la actriz protagonista, para ofrecerla en sacrificio ritual a King, un gigantesco gorila.',
      rating: 7.585,
      edition: 'Español',
      url: 'https://archive.org/download/king-kong-1933-espanol_202401/King%20Kong%20-1933-%20Espa%C3%B1ol.mp4',
    },
    {
      id: 3035,
      type: 'movie',
      title: 'Frankenstein',
      releaseDate: '1931-11-21',
      posterUrl: 'https://image.tmdb.org/t/p/w500/qHXeXUHebXaExr1r3h2RtO1j2QB.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/wFbPbJ9uRDpjY7micBTeolgkOA4.jpg',
      overview:
        'El doctor Henry Von Frankenstein acomete un experimento tenebroso: construir, a partir de fragmentos de cadáveres, un nuevo ser humano. Con la ayuda de su criado Fritz, se adentra durante la noche en los cementerios de la localidad para arrancar a los cadáveres las partes que necesita. Lo que ignora es que el cerebro que ha utilizado en su experimento había pertenecido a un criminal.',
      rating: 7.459,
      edition: 'Español',
      url: 'https://archive.org/download/frankenstein-1931-doblada-al-espanol/Frankenstein%20(1931)%20Doblada%20al%20espa%C3%B1ol.mp4',
    },
    {
      id: 10787,
      type: 'movie',
      title: 'El hombre invisible',
      releaseDate: '1933-10-31',
      posterUrl: 'https://image.tmdb.org/t/p/w500/hW9zHASawkDleUH0pzKKUvqpnhD.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/uGXid3UHMzoL2hyNfWSPDWkqbKC.jpg',
      overview:
        'Un científico consigue volverse invisible. Mientras intenta recuperar su apariencia, el experimento empieza a alterar su conducta.',
      rating: 7.5,
      edition: 'Español',
      url: 'https://archive.org/download/invisible-man-1933-doblada-al-eapanol/Invisible%20Man%20(1933)%20Doblada%20al%20eapa%C3%B1ol.mp4',
    },
    {
      id: 229,
      type: 'movie',
      title: 'La novia de Frankenstein',
      releaseDate: '1935-04-20',
      posterUrl: 'https://image.tmdb.org/t/p/w500/7FZPVHG3Llotb1rUzHWouSzevYV.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/hrED8MSOn4xJP9Cpk7WomUcFKGI.jpg',
      overview:
        'Después de la huida del monstruo creado por el doctor Frankenstein (Colin Clavel), el siniestro Dr. Praetorius (Ernest Thesiger) propone al cientifico la creación de una compañera para el monstruo.',
      rating: 7.485,
      edition: 'Español',
      url: 'https://archive.org/download/lp-473-pl/LP473PL.mp4',
    },
    {
      id: 16559,
      type: 'movie',
      title: 'El retrato de Dorian Gray',
      releaseDate: '1945-03-03',
      posterUrl: 'https://image.tmdb.org/t/p/w500/f456gG1RPIuVvuHcaAWsp4M7dbx.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/6LF0NpAu1Ea8ZlWTjwm4lWaBsyp.jpg',
      overview:
        'Dorian Gray (Hurd Hutfield) es un joven aristócrata muy atractivo que vende su alma al Diablo a cambio de la eterna juventud. Gracias a una invocación consigue que sea el retrato que le ha hecho su amigo Basil Hallward (Lowell Gilmore) el que sufra el proceso natural del envejecimiento.',
      rating: 7.13,
      edition: 'Español',
      url: 'https://archive.org/download/ep-345-pe/EP345PE.mp4',
    },
    {
      id: 32613,
      type: 'movie',
      title: 'Pánico en el Transiberiano',
      releaseDate: '1972-09-30',
      posterUrl: 'https://image.tmdb.org/t/p/w500/o79dacG17LtfsAhjiVxgUhsJAbb.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/ok4zZ7MCpYS6PaT2ijUrb7Ankc5.jpg',
      overview:
        'El cuerpo de una criatura de naturaleza desconocida encontrado en Manchuria por el Profesor Saxton, un científico inglés, es trasladado a Londres a bordo del ferrocarril transiberiano. Comienza así un viaje que estará plagado de intrigas y muertes a raíz de la resurrección del monstruo que se revela extraterrestre.',
      rating: 6.336,
      edition: 'Subtítulos en español',
      url: 'https://archive.org/download/HorrorExpresswithSpanishSubtitles/horror_express_subs.mp4',
    },
    {
      id: 15493,
      type: 'movie',
      title: 'Star Wreck: In the Pirkinning',
      releaseDate: '2005-08-20',
      posterUrl: 'https://image.tmdb.org/t/p/w500/5DgNTleInAJt9QFoBPztE3Opf7u.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/6DXBDBEh2urBMgWl4nE6Ok7qH8a.jpg',
      overview:
        'Una parodia de ciencia ficción en la que una flota atraviesa un agujero de gusano y se enfrenta a otra realidad.',
      rating: 6.771,
      edition: 'Subtítulos en español',
      url: 'https://archive.org/download/Star_Wreck_In_the_Pirkinning_VOScastellano/Star_Wreck_In_the_Pirkinning_VOScastellano.mp4',
    },
    {
      id: 1177628,
      type: 'movie',
      title: 'Wing It!',
      releaseDate: '2023-09-06',
      posterUrl: 'https://image.tmdb.org/t/p/w500/kVRGAgqUC2u75pLsXgDj14tOsRJ.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/o2G1kW9pCcRo7NmiZhJBm5LcVpH.jpg',
      overview:
        'Un conejo intenta terminar una tarea en casa mientras un pequeño intruso convierte la oficina en un campo de batalla.',
      rating: 7,
      edition: 'Sin diálogos',
      url: 'https://archive.org/download/wing-it/Wing%20It.ia.mp4',
    },
    {
      id: 1062079,
      type: 'movie',
      title: 'Charge',
      releaseDate: '2022-12-15',
      posterUrl: 'https://image.tmdb.org/t/p/w500/nei66j5yYOsXzX71BUSnzv9kFlZ.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/6ffNzFFj63zrxFUBM9rvvfJ4Qoz.jpg',
      overview:
        'En una ciudad al límite, un padre se adentra en una fábrica de baterías para conseguir energía para su familia.',
      rating: 7.1,
      edition: 'Idioma sin confirmar',
      url: 'https://archive.org/download/charge_202601/Charge.ia.mp4',
    },
    {
      id: 593048,
      type: 'movie',
      title: 'Spring',
      releaseDate: '2019-04-04',
      posterUrl: 'https://image.tmdb.org/t/p/w500/g5dSJtpoXYCSVx70srSAc3wqNFc.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/lL04DVOu1b64Xoj1EuWHZdtcfaZ.jpg',
      overview: 'Una pastora y su perro se aventuran en la montaña para despertar la primavera.',
      rating: 7.6,
      edition: 'Sin diálogos',
      url: 'https://archive.org/download/spring_202601/Spring.ia.mp4',
    },
    {
      id: 891761,
      type: 'movie',
      title: 'Sprite Fright',
      releaseDate: '2021',
      posterUrl: 'https://image.tmdb.org/t/p/w500/ynuH5sjCLHhlwN3bKW8yWxrMbbl.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/aCMT1okuiKFnyKHdCOez66rJKyT.jpg',
      overview: 'Un grupo de excursionistas perturba a las pequeñas criaturas que habitan en el bosque.',
      rating: 7.7,
      edition: 'Idioma sin confirmar',
      url: 'https://archive.org/download/sprite-fright/Sprite%20Fright%20-%20Open%20Movie%20by%20Blender%20Studio-804p.mp4',
    },
    {
      id: 45745,
      type: 'movie',
      title: 'Sintel',
      releaseDate: '2010-09-30',
      posterUrl: 'https://image.tmdb.org/t/p/w500/l98Zns4oQe1BSvbF4hJ8oL6VSf0.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/msqeiEyIRpPAtrCeRGFNZQ9tkJL.jpg',
      overview: 'Una joven guerrera busca al dragón que rescató cuando era pequeño.',
      rating: 7.3,
      edition: 'Idioma sin confirmar',
      url: 'https://archive.org/download/sintel_cc_by_2010/sintel-2048-stereo.ia.mp4',
    },
  ];
  const movies = entries.map(({ url, ...media }) => media);
  const active = () => !read('muted', []).includes(provider.id);
  function find(type, id) {
    if (type === 'movie' && active()) return movies.find((m) => String(m.id) === String(id));
  }
  function load(m) {
    const item = entries.find((v) => v.id === Number(m.id));
    return {
      providers: [{ ...provider, status: 'ok', count: 1 }],
      streams: [
        {
          providerId: provider.id,
          providerName: provider.name,
          title: item.edition,
          url: item.url,
          format: 'MP4',
          sourceKey: provider.id + ':' + item.id,
          audioStatus: 'unverified',
          subtitles: [],
          reportedSpanish: item.edition === 'Español',
        },
      ],
    };
  }
  return { provider, active, movies, find, load };
})();

// Only public HTTPS MP4s from rb1223/exmachima @ e6dd21c, matched by release and TMDB ID.
// Bundle the checked subset so we never ship the mixed playlist or wait for it at startup.
const recentVod = (() => {
  const provider = { id: 'exmachima', name: 'Exmachima' };
  const external = { id: 'ok-video', name: 'OK Video' };
  const direct = [
    {
      id: 1032863,
      type: 'movie',
      title: 'La hipótesis del amor',
      releaseDate: '2026-09-23',
      posterUrl: 'https://image.tmdb.org/t/p/w500/ylrSdW6fZYwaInYH6WAqvIEnSiV.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/o7Oy9Gbx1CCyaweL8xUhtMW4Puq.jpg',
      overview:
        'Basada en el éxito del New York Times, La hipótesis del amor sigue a Olive, una estudiante de doctorado que besa por impulso al profesor más intimidante del departamento, Adam Carlsen. Ambos necesitan fingir que están en una relación y comienzan un experimento de química que podría resultar en amor.',
      rating: 7.762,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fww1/e7/s8/2/O/p/F/2/OpF2A.aaa.mp4',
    },
    {
      id: 1315772,
      type: 'movie',
      title: 'Minions & Monstruos',
      releaseDate: '2026-06-24',
      posterUrl: 'https://image.tmdb.org/t/p/w500/uNtBRRLNsCiCcqccv3CMWPx5Xz.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/kkcwhgSFd81QDlXo8ytrpHPQjhy.jpg',
      overview:
        'Esta es la historia alocada, ridícula y totalmente verídica de cómo los Minions conquistaron Hollywood, se convirtieron en estrellas de cine, lo perdieron todo, desataron monstruos en el mundo y luego se unieron para intentar salvar al planeta del caos que acababan de crear.',
      rating: 7.5,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fww1/66/s8/2/e/y/1/O/ey1OA.aaa.mp4',
    },
    {
      id: 1081003,
      type: 'movie',
      title: 'Supergirl',
      releaseDate: '2026-06-24',
      posterUrl: 'https://image.tmdb.org/t/p/w500/xhei2GX9L2H1eQlrHeFw44VNLd1.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/54KIfdTEzOliHDKx0OkzYGqAICx.jpg',
      overview:
        'Mientras celebra su cumpleaños número 21, Kara Zor-El viaja por la galaxia con su perro Krypto, durante el cual conoce a la joven Ruthye Marye Knoll y emprende una "búsqueda asesina de venganza".',
      rating: 6.608,
      edition: 'Exmachima',
      url: 'https://1a-1791.com/video/fwe2/78/s8/2/M/i/h/K/MihKA.aaa.mp4',
    },
    {
      id: 1284465,
      type: 'movie',
      title: 'La muerte de Robin Hood',
      releaseDate: '2026-06-18',
      posterUrl: 'https://image.tmdb.org/t/p/w500/k1kZXvpVusYQzi56VLuu0AgxTdB.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/lh3BDkmWJh998n4fQcHYcVi7dpm.jpg',
      overview:
        'Una cruda reinterpretación de la leyenda de Robin Hood donde un solitario marcado por la batalla, atormentado por su violento pasado, encuentra la redención a través de una mujer enigmática tras una grave herida.',
      rating: 6.6,
      edition: 'Exmachima',
      url: 'https://1a-1791.com/video/fww1/12/s8/2/6/G/_/N/6G_NA.aaa.mp4',
    },
    {
      id: 1084244,
      type: 'movie',
      title: 'Toy Story 5',
      releaseDate: '2026-06-17',
      posterUrl: 'https://image.tmdb.org/t/p/w500/zkQmhKTszD48vEcjIfwAlqLnGSr.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/qjTqY5coNiz6sVtPng40IzltsoN.jpg',
      overview:
        'Cuando Woody logra regresar con Buzz, Jessie y el resto de la pandilla, descubren una nueva amenaza: la tecnología. Un nuevo tiempo de juego para los niños.',
      rating: 8.177,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fwe2/39/s8/2/O/a/P/C/OaPCA.aaa.mp4',
    },
    {
      id: 1477317,
      type: 'movie',
      title: 'Culpa Tuya: Londres',
      releaseDate: '2026-06-17',
      posterUrl: 'https://image.tmdb.org/t/p/w500/oeOmayFaiGz6km5vShPpDBQnZf1.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/wQOhbCP6H8bO5ddlXDZT207orew.jpg',
      overview:
        'Nick y Noah están empezando aventuras que les cambiarán la vida y que amenazan con separarlos: Nick en los negocios con su padre y Noah comenzando un nuevo capítulo en la Universidad de Oxford. Ahora viviendo vidas separadas y conociendo gente nueva, se ven envueltos en tentaciones, rivalidades y traiciones, y su vínculo se pone a prueba como nunca antes. A medida que los secretos se revelan y las tentaciones aumentan, deben luchar para mantenerse unidos o arriesgarse a perderlo todo.',
      rating: 7.389,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fww1/17/s8/2/c/F/0/x/cF0xA.aaa.mp4',
    },
    {
      id: 1375646,
      type: 'movie',
      title: 'Zona cero',
      releaseDate: '2026-05-21',
      posterUrl: 'https://image.tmdb.org/t/p/w500/slNIQVItvsy5CzW4SqSDQCuybag.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/iGViga8sDCET1S6GfwOlAbuhSGQ.jpg',
      overview:
        'En una conferencia de biotecnología, un virus de mutación rápida se desata y el recinto queda sellado. Con el contagio en expansión y los infectados evolucionando en formas impredecibles, un grupo de sobrevivientes deberá abrirse paso en un encierro donde cada minuto cambia las reglas.',
      rating: 8.119,
      edition: 'Exmachima',
      url: 'https://grrfff66me7t.objectstorage.sa-saopaulo-1.oci.customer-oci.com/n/grrfff66me7t/b/Cubojoselyn/o/reset%2Fpeliculas%2Fpeliculas2026%2FVer%20Colony%20Online%20Castellano%20Latino%20Subtitulada%20HD%20-%20HDFull.mp4',
    },
    {
      id: 1007757,
      type: 'movie',
      title: 'Intercambiados',
      releaseDate: '2026-05-01',
      posterUrl: 'https://image.tmdb.org/t/p/w500/cFMqLI43ybVFyarJTnfV9YO9KUC.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/zMwhWailP1WY7sb6AoE6b8ugoy.jpg',
      overview:
        'Una pequeña criatura del bosque y un ave majestuosa intercambian cuerpos. Ahora, deben aliarse para sobrevivir a la aventura más salvaje de sus vidas.',
      rating: 8.802,
      edition: 'Exmachima',
      url: 'https://1a-1791.com/video/fww1/a4/s8/2/e/N/-/j/eN-jA.aaa.mp4',
    },
    {
      id: 1127384,
      type: 'movie',
      title: 'Impacto mortal',
      releaseDate: '2026-04-30',
      posterUrl: 'https://image.tmdb.org/t/p/w500/A0kR1btRg3aa6bphfD9BnB66fL9.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/szKv713FcUXx6hcfdY369vtkmzr.jpg',
      overview:
        'Un grupo de pasajeros internacionales en ruta de Los Ángeles a Shanghai se ven obligados a realizar un aterrizaje de emergencia en aguas infestadas de tiburones. Ahora deben superar el frenesí de los tiburones merodeantes.',
      rating: 7.283,
      edition: 'Exmachima',
      url: 'https://1a-1791.com/video/fww1/3a/s8/2/U/o/k/L/UokLA.aaa.mp4',
    },
    {
      id: 1304313,
      type: 'movie',
      title: 'La posesión de la momia',
      releaseDate: '2026-04-15',
      posterUrl: 'https://image.tmdb.org/t/p/w500/5RhY8eHWzvjw32449pHdUkOeDCN.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/wr8k3DsJvqlFeR3xE1xfIsasNUb.jpg',
      overview:
        'La joven hija de un periodista desaparece en el desierto sin dejar rastro. Ocho años después, la familia rota se sorprende cuando ella regresa con ellos, mientras lo que debería ser una reunión alegre se convierte en una pesadilla viviente.',
      rating: 7.744,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fwe2/4b/s8/2/Q/u/s/q/QusqA.aaa.mp4',
    },
    {
      id: 1084577,
      type: 'movie',
      title: 'Bolas arriba',
      releaseDate: '2026-04-15',
      posterUrl: 'https://image.tmdb.org/t/p/w500/uVybc3pLqHSoMC73kElu93oJBRQ.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/qE0FswzjACs2kvAycYVS2zcmgec.jpg',
      overview:
        'Dos ejecutivos de marketing estadounidenses son despedidos por desaprovechar una oportunidad de patrocinio con un cliente y deciden usar sus entradas gratis para un importante partido de fútbol. Su desenfreno bajo los efectos del alcohol los convierte en perseguidos por todo el país.',
      rating: 5.7,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fww1/f2/s8/2/e/4/v/m/e4vmA.aaa.mp4',
    },
    {
      id: 687163,
      type: 'movie',
      title: 'Proyecto Fin del Mundo',
      releaseDate: '2026-03-15',
      posterUrl: 'https://image.tmdb.org/t/p/w500/zpDlbF2dvGKoOQ4aibUa8Z25k1f.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/o8d54pvtPMYQdR5uPSYaMzKZJdB.jpg',
      overview:
        'El profesor de ciencias Ryland Grace despierta en una nave espacial a años luz de su hogar sin recordar quién es ni cómo llegó allí. A medida que recupera la memoria, comienza a descubrir su misión: resolver el enigma de la misteriosa sustancia que está causando la extinción del sol.',
      rating: 8.594,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fwe2/0b/s8/2/m/C/e/c/mCecA.aaa.mp4',
    },
    {
      id: 1510745,
      type: 'movie',
      title: '911: Llamada Infernal',
      releaseDate: '2026-03-12',
      posterUrl: 'https://image.tmdb.org/t/p/w500/4RLPhr9JUtGIChD0Yh9CdFltuX3.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/qmWypRw88VYp35oTQn0a1sqdZRs.jpg',
      overview:
        'Durante una llamada rutinaria por disturbios domésticos, un trágico accidente lleva a dos oficiales de policía a una pesadilla implacable que revela la existencia de un culto aterrador.',
      rating: 5.959,
      edition: 'Exmachima',
      url: 'https://1a-1791.com/video/fwe2/ee/s8/2/o/W/h/N/oWhNA.aaa.mp4',
    },
    {
      id: 1327819,
      type: 'movie',
      title: 'Hoppers: Operación castor',
      releaseDate: '2026-03-04',
      posterUrl: 'https://image.tmdb.org/t/p/w500/xjtWQ2CL1mpmMNwuU5HeS4Iuwuu.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/u53UYu5XG2hNgWGvs3xGhAVzypl.jpg',
      overview:
        'Mabel, una amante de los animales, utiliza una nueva e inteligente tecnología diseñada para "transmitir" la conciencia humana a animales robóticos realistas en un intento de comunicarse con los castores, descubriendo misterios dentro del mundo animal más allá de lo que pudiera haber imaginado.',
      rating: 8.1,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fww1/d7/s8/2/U/-/z/j/U-zjA.aaa.mp4',
    },
    {
      id: 1359005,
      type: 'movie',
      title: 'Sueños galácticos',
      releaseDate: '2026-02-17',
      posterUrl: 'https://image.tmdb.org/t/p/w500/yeXvd6Sx5CG5NfYHUiNUQEMh6z7.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/AdsSM2GIlub3dB74ibSnWLJYsT0.jpg',
      overview:
        'Ambientada en un futuro cercano, la historia gira en torno al surgimiento de la tecnología de realidad onírica “Good Dreams”, que permite a las personas hacer todo lo que deseen dentro de sus propios sueños creados por ellos mismos. Sin embargo, una crisis provocada por estos sueños comienza a desarrollarse en silencio.',
      rating: 8.1,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fwe2/35/s8/2/U/f/O/y/UfOyA.aaa.mp4',
    },
    {
      id: 1315303,
      type: 'movie',
      title: 'Primate',
      releaseDate: '2026-01-01',
      posterUrl: 'https://image.tmdb.org/t/p/w500/sx1OuafE2h0ADOX4gKRA02ki1li.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/9uakM2woks0JV8HKIc4oatIVS88.jpg',
      overview:
        'De vuelta de la universidad, Lucy se reúne con su familia, incluyendo a su mascota, el chimpancé Ben. Sin embargo, Ben contrae rabia durante una fiesta en la piscina y se vuelve agresivo.',
      rating: 6.384,
      edition: 'Exmachima',
      url: 'https://hugh.cdn.rumble.cloud/video/fww1/f7/s8/2/U/n/x/Y/UnxYz.aaa.mp4',
    },
  ];
  // Public player IDs reviewed separately from the metadata. Never trust an iframe URL from a playlist or history.
  // tokio14-dot/sagas and tokio14-dot/prrr (EXTRENOS).
  const feature = {
    id: 1300968,
    type: 'movie',
    title: 'Los juegos del hambre: Amanecer en la cosecha',
    releaseDate: '2026-11-18',
    posterUrl: 'https://image.tmdb.org/t/p/w500/8K4lZ5oepk3kArMWfQuqSegxSRe.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w1280/aqFZcr2dxSZ2UwWSo1WC6C0rwDf.jpg',
    overview:
      'Ambientada décadas antes de los eventos liderados por Katniss y Peeta, la historia sigue a Haymitch Abernathy, el enigmático ganador del 50° Torneo de Los juegos del hambre, en una versión más brutal y decisiva de la competencia. La película también mostrará la primera aparición televisiva de Caesar Flickerman, cuya cobertura transformará para siempre la forma en que Panem vive los Juegos.',
    rating: 7.597,
    edition: 'OK Video · externo',
  };
  const features = [
    feature,
    {
      id: 1423191,
      type: 'movie',
      title: 'Resident Evil: Noche cero',
      releaseDate: '2026-09-16',
      posterUrl: 'https://image.tmdb.org/t/p/w500/hSfOgxhZu604ZGd2nMYp3EDh6nD.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/3icyRAqgakNcQn6aDVz9libFmBA.jpg',
      overview:
        'Un desafortunado mensajero, encargado de entregar un paquete a un hospital remoto, se ve atrapado en medio de un brote y debe luchar contra hordas de criaturas mutantes para sobrevivir.',
      rating: 7.493,
      edition: 'OK Video · externo',
    },
    {
      id: 969681,
      type: 'movie',
      title: 'Spider-Man: Un nuevo día',
      releaseDate: '2026-07-29',
      posterUrl: 'https://image.tmdb.org/t/p/w500/fBFjaDWfNslvrs6bJjknmG27wOS.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/r08LxMJCbf1SiJIWeyH9aJmdqwC.jpg',
      overview:
        'A medida qué Spider-Man está en la cima de su carrera protegiendo la ciudad de Nueva York, una serie de crímenes inusuales lo arrastran a una red de misterios más grande de lo que jamás haya enfrentado.',
      rating: 8.395,
      edition: 'OK Video · externo',
    },
  ];
  const embeds = new Map([
    [1300968, { videoId: '16801363200722', note: '2 h 30 min · Idioma y versión sin confirmar.' }],
    [
      1423191,
      {
        videoId: '17168978545211',
        note: '1 h 26 min · La fuente indica audio latino. Dura unos 8 minutos menos que la ficha y podría estar incompleta.',
      },
    ],
    [969681, { videoId: '16459960289805', note: '2 h 25 min · La fuente indica audio latino.' }],
  ]);
  const enabled = (p) => !read('muted', []).includes(p.id);
  const isExternal = (m) => m.type === 'movie' && embeds.has(Number(m.id)) && enabled(external);
  const cards = direct.map(({ url, ...media }) => media);
  function movies() {
    return [...(enabled(provider) ? cards : []), ...(enabled(external) ? features : [])];
  }
  function find(type, id) {
    if (type === 'movie') return movies().find((m) => m.id === Number(id));
  }
  function load(m) {
    if (m.type !== 'movie' || !enabled(provider)) return;
    const item = direct.find((d) => d.id === Number(m.id));
    if (!item) return;
    return {
      providers: [{ ...provider, status: 'ok', count: 1 }],
      streams: [
        {
          providerId: provider.id,
          providerName: provider.name,
          title: 'MP4',
          format: 'MP4',
          url: item.url,
          sourceKey: provider.id + ':' + item.id,
          audioStatus: 'unverified',
          subtitles: [],
          catalog: true,
        },
      ],
    };
  }
  function externalNote(m) {
    return isExternal(m) ? embeds.get(Number(m.id)).note : '';
  }
  function embed(m) {
    if (!isExternal(m)) return;
    const frame = document.createElement('iframe');
    frame.title = 'OK Video · ' + find(m.type, m.id).title;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
    frame.allow = 'fullscreen; autoplay; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'no-referrer';
    frame.src = 'https://ok.ru/videoembed/' + embeds.get(Number(m.id)).videoId;
    return frame;
  }
  return { provider, external, enabled, isExternal, externalNote, movies, find, load, embed };
})();
