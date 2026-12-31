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
